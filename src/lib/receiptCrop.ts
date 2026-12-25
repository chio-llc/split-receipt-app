export type CropRect = {
  x: number
  y: number
  width: number
  height: number
}

const ANALYSIS_WIDTH = 180

type Analysis = {
  width: number
  height: number
  lum: Float32Array
  sat: Float32Array
}

function analyze(data: Uint8ClampedArray, width: number, height: number): Analysis {
  const scale = Math.min(1, ANALYSIS_WIDTH / width)
  const aw = Math.max(1, Math.round(width * scale))
  const ah = Math.max(1, Math.round(height * scale))
  const lum = new Float32Array(aw * ah)
  const sat = new Float32Array(aw * ah)

  for (let y = 0; y < ah; y += 1) {
    const sy = Math.min(height - 1, Math.floor(((y + 0.5) * height) / ah))
    for (let x = 0; x < aw; x += 1) {
      const sx = Math.min(width - 1, Math.floor(((x + 0.5) * width) / aw))
      const index = (sy * width + sx) * 4
      const red = data[index]
      const green = data[index + 1]
      const blue = data[index + 2]
      const max = Math.max(red, green, blue)
      const min = Math.min(red, green, blue)
      const slot = y * aw + x
      lum[slot] = 0.2126 * red + 0.7152 * green + 0.0722 * blue
      sat[slot] = max === 0 ? 0 : (max - min) / max
    }
  }

  return { width: aw, height: ah, lum, sat }
}

function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((left, right) => left - right)
  return sorted[Math.floor(sorted.length / 2)] ?? 0
}

function borderMedian(lum: Float32Array, width: number, height: number): number {
  const marginX = Math.max(1, Math.round(width * 0.05))
  const marginY = Math.max(1, Math.round(height * 0.05))
  const values: number[] = []
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (x < marginX || y < marginY || x >= width - marginX || y >= height - marginY) {
        values.push(lum[y * width + x])
      }
    }
  }
  return median(values)
}

function dilateMask(mask: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  const dilated = new Uint8Array(mask.length)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let on = 0
      for (let dy = -radius; dy <= radius && !on; dy += 1) {
        const yy = y + dy
        if (yy < 0 || yy >= height) continue
        for (let dx = -radius; dx <= radius; dx += 1) {
          const xx = x + dx
          if (xx < 0 || xx >= width) continue
          if (mask[yy * width + xx]) {
            on = 1
            break
          }
        }
      }
      dilated[y * width + x] = on
    }
  }
  return dilated
}

function erodeMask(mask: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  const eroded = new Uint8Array(mask.length)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let on = 1
      for (let dy = -radius; dy <= radius && on; dy += 1) {
        const yy = y + dy
        if (yy < 0 || yy >= height) continue
        for (let dx = -radius; dx <= radius; dx += 1) {
          const xx = x + dx
          if (xx < 0 || xx >= width) continue
          if (!mask[yy * width + xx]) {
            on = 0
            break
          }
        }
      }
      eroded[y * width + x] = on
    }
  }
  return eroded
}

function closeMask(mask: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  return erodeMask(dilateMask(mask, width, height, radius), width, height, radius)
}

function openMask(mask: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  return dilateMask(erodeMask(mask, width, height, radius), width, height, radius)
}

type Component = {
  area: number
  ink: number
  minX: number
  minY: number
  maxX: number
  maxY: number
}

function components(mask: Uint8Array, lum: Float32Array, width: number, height: number): Component[] {
  const labels = new Int32Array(mask.length)
  const found: Component[] = []
  const stack: number[] = []

  for (let start = 0; start < mask.length; start += 1) {
    if (!mask[start] || labels[start]) continue
    const id = found.length + 1
    const component: Component = {
      area: 0,
      ink: 0,
      minX: width,
      minY: height,
      maxX: 0,
      maxY: 0,
    }
    stack.push(start)
    labels[start] = id
    while (stack.length > 0) {
      const index = stack.pop() ?? 0
      const x = index % width
      const y = Math.floor(index / width)
      component.area += 1
      if (lum[index] < 120) component.ink += 1
      if (x < component.minX) component.minX = x
      if (y < component.minY) component.minY = y
      if (x > component.maxX) component.maxX = x
      if (y > component.maxY) component.maxY = y
      const neighbors = [index - 1, index + 1, index - width, index + width]
      for (const next of neighbors) {
        if (next < 0 || next >= mask.length || labels[next] || !mask[next]) continue
        const nx = next % width
        if (Math.abs(nx - x) + Math.abs(Math.floor(next / width) - y) !== 1) continue
        labels[next] = id
        stack.push(next)
      }
    }
    found.push(component)
  }

  return found
}

function mapBox(
  box: { minX: number; minY: number; maxX: number; maxY: number },
  analysis: Analysis,
  width: number,
  height: number,
): CropRect {
  const padX = Math.max(2, Math.round(width * 0.012))
  const padY = Math.max(2, Math.round(height * 0.012))
  const x = Math.max(0, Math.floor((box.minX / analysis.width) * width) - padX)
  const y = Math.max(0, Math.floor((box.minY / analysis.height) * height) - padY)
  const right = Math.min(width, Math.ceil(((box.maxX + 1) / analysis.width) * width) + padX)
  const bottom = Math.min(height, Math.ceil(((box.maxY + 1) / analysis.height) * height) + padY)
  return { x, y, width: Math.max(1, right - x), height: Math.max(1, bottom - y) }
}

function coversMost(crop: CropRect, width: number, height: number): boolean {
  return crop.width * crop.height >= width * height * 0.9
}

function paperCrop(analysis: Analysis, width: number, height: number): CropRect | "full" | null {
  const background = borderMedian(analysis.lum, analysis.width, analysis.height)
  const mask = new Uint8Array(analysis.lum.length)
  const paperFloor = background < 140 ? 150 : background + 16
  for (let index = 0; index < analysis.lum.length; index += 1) {
    const paper = analysis.lum[index] >= paperFloor && analysis.lum[index] >= 125 && analysis.sat[index] <= 0.34
    mask[index] = paper ? 1 : 0
  }

  const solid = openMask(mask, analysis.width, analysis.height, 1)
  const closed = closeMask(solid, analysis.width, analysis.height, 2)
  const imageArea = analysis.width * analysis.height
  let best: Component | null = null
  let bestScore = 0

  for (const component of components(closed, analysis.lum, analysis.width, analysis.height)) {
    if (component.area < imageArea * 0.08) continue
    const boxW = component.maxX - component.minX + 1
    const boxH = component.maxY - component.minY + 1
    const fill = component.area / (boxW * boxH)
    if (fill < 0.5) continue
    const aspect = boxH / boxW
    if (aspect < 0.28 || aspect > 7) continue
    if (component.ink < Math.max(8, component.area * 0.008)) continue

    const centerX = (component.minX + component.maxX) / 2 / analysis.width
    const centerY = (component.minY + component.maxY) / 2 / analysis.height
    const centered = 1 - Math.min(1, Math.hypot(centerX - 0.5, centerY - 0.5))
    const score = component.ink * 3 + component.area + centered * imageArea * 0.15
    if (score > bestScore) {
      bestScore = score
      best = component
    }
  }

  if (!best) return null
  const crop = mapBox(best, analysis, width, height)
  return coversMost(crop, width, height) ? "full" : crop
}

function textCrop(analysis: Analysis, width: number, height: number): CropRect | null {
  const cell = 6
  const cols = Math.ceil(analysis.width / cell)
  const rows = Math.ceil(analysis.height / cell)
  const texty = new Uint8Array(cols * rows)
  const edges: number[] = []

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      let edge = 0
      let samples = 0
      const x0 = col * cell
      const y0 = row * cell
      for (let y = y0; y < Math.min(analysis.height - 1, y0 + cell); y += 1) {
        for (let x = x0; x < Math.min(analysis.width - 1, x0 + cell); x += 1) {
          const index = y * analysis.width + x
          edge += Math.abs(analysis.lum[index] - analysis.lum[index + 1])
          edge += Math.abs(analysis.lum[index] - analysis.lum[index + analysis.width])
          samples += 1
        }
      }
      const mean = samples === 0 ? 0 : edge / samples
      edges.push(mean)
    }
  }

  const threshold = Math.max(18, median(edges) * 2.4)
  for (let index = 0; index < edges.length; index += 1) {
    texty[index] = edges[index] >= threshold ? 1 : 0
  }

  const grown = closeMask(texty, cols, rows, 1)
  const groups = components(grown, new Float32Array(grown.length).fill(200), cols, rows)
  let best: Component | null = null
  for (const group of groups) {
    if (!best || group.area > best.area) best = group
  }
  if (!best || best.area < 4) return null

  const crop = mapBox(
    {
      minX: best.minX * cell,
      minY: best.minY * cell,
      maxX: Math.min(analysis.width - 1, (best.maxX + 1) * cell),
      maxY: Math.min(analysis.height - 1, (best.maxY + 1) * cell),
    },
    analysis,
    width,
    height,
  )
  if (coversMost(crop, width, height)) return null
  if (crop.width * crop.height < width * height * 0.12) return null
  return crop
}

function paperLike(analysis: Analysis, x: number, y: number): boolean {
  const index = y * analysis.width + x
  if (analysis.lum[index] < 148 || analysis.sat[index] > 0.3) return false
  const right = x + 1 < analysis.width ? Math.abs(analysis.lum[index] - analysis.lum[index + 1]) : 0
  const down = y + 1 < analysis.height ? Math.abs(analysis.lum[index] - analysis.lum[index + analysis.width]) : 0
  return right + down < 28
}

function longestRun(flags: boolean[]): { start: number; end: number } | null {
  let best: { start: number; end: number } | null = null
  let start = -1
  for (let index = 0; index <= flags.length; index += 1) {
    if (index < flags.length && flags[index]) {
      if (start < 0) start = index
      continue
    }
    if (start >= 0) {
      if (!best || index - start > best.end - best.start) best = { start, end: index - 1 }
      start = -1
    }
  }
  return best
}

function trimToPaper(crop: CropRect, analysis: Analysis, width: number, height: number): CropRect {
  const left = Math.max(0, Math.floor((crop.x / width) * analysis.width))
  const top = Math.max(0, Math.floor((crop.y / height) * analysis.height))
  const right = Math.min(analysis.width - 1, Math.ceil(((crop.x + crop.width) / width) * analysis.width) - 1)
  const bottom = Math.min(analysis.height - 1, Math.ceil(((crop.y + crop.height) / height) * analysis.height) - 1)

  const columns: boolean[] = []
  for (let x = left; x <= right; x += 1) {
    let paper = 0
    let total = 0
    for (let y = top; y <= bottom; y += 1) {
      total += 1
      if (paperLike(analysis, x, y)) paper += 1
    }
    columns.push(total > 0 && paper / total >= 0.42)
  }
  const rows: boolean[] = []
  for (let y = top; y <= bottom; y += 1) {
    let paper = 0
    let total = 0
    for (let x = left; x <= right; x += 1) {
      total += 1
      if (paperLike(analysis, x, y)) paper += 1
    }
    rows.push(total > 0 && paper / total >= 0.42)
  }

  const columnRun = longestRun(columns)
  if (!columnRun || columnRun.end - columnRun.start < 8) return crop

  let rowStart = 0
  let rowEnd = rows.length - 1
  while (rowStart < rowEnd && !rows[rowStart]) rowStart += 1
  while (rowEnd > rowStart && !rows[rowEnd]) rowEnd -= 1

  const inset = Math.max(1, Math.round((columnRun.end - columnRun.start) * 0.015))
  return mapBox(
    {
      minX: left + columnRun.start + inset,
      minY: top + rowStart,
      maxX: left + columnRun.end - inset,
      maxY: top + rowEnd,
    },
    analysis,
    width,
    height,
  )
}

export function findReceiptCrop(data: Uint8ClampedArray, width: number, height: number): CropRect | null {
  if (width < 48 || height < 48 || data.length < width * height * 4) return null
  const analysis = analyze(data, width, height)
  const paper = paperCrop(analysis, width, height)
  const found = paper && paper !== "full" ? paper : textCrop(analysis, width, height)
  if (!found) return null
  const trimmed = trimToPaper(found, analysis, width, height)
  return coversMost(trimmed, width, height) ? found : trimmed
}

function enhanceReceipt(context: CanvasRenderingContext2D, width: number, height: number) {
  const image = context.getImageData(0, 0, width, height)
  const samples: number[] = []
  for (let index = 0; index < image.data.length; index += 16) {
    const red = image.data[index]
    const green = image.data[index + 1]
    const blue = image.data[index + 2]
    samples.push(0.2126 * red + 0.7152 * green + 0.0722 * blue)
  }
  samples.sort((left, right) => left - right)
  const low = samples[Math.floor(samples.length * 0.02)] ?? 0
  const high = samples[Math.floor(samples.length * 0.98)] ?? 255
  const span = Math.max(24, high - low)

  for (let index = 0; index < image.data.length; index += 4) {
    const red = image.data[index]
    const green = image.data[index + 1]
    const blue = image.data[index + 2]
    const lum = 0.2126 * red + 0.7152 * green + 0.0722 * blue
    const stretched = Math.max(0, Math.min(255, ((lum - low) / span) * 255))
    image.data[index] = stretched
    image.data[index + 1] = stretched
    image.data[index + 2] = stretched
  }
  context.putImageData(image, 0, 0)
}

export async function isolateReceipt(file: Blob): Promise<{ image: Blob; cropped: boolean }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
  try {
    const probe = document.createElement("canvas")
    const probeScale = Math.min(1, 720 / bitmap.width)
    probe.width = Math.max(1, Math.round(bitmap.width * probeScale))
    probe.height = Math.max(1, Math.round(bitmap.height * probeScale))
    const probeContext = probe.getContext("2d", { willReadFrequently: true })
    if (!probeContext) return { image: file, cropped: false }
    probeContext.drawImage(bitmap, 0, 0, probe.width, probe.height)
    const pixels = probeContext.getImageData(0, 0, probe.width, probe.height)
    const found = findReceiptCrop(pixels.data, probe.width, probe.height)
    const scaleX = bitmap.width / probe.width
    const scaleY = bitmap.height / probe.height
    const crop = found
      ? {
          x: Math.max(0, Math.floor(found.x * scaleX)),
          y: Math.max(0, Math.floor(found.y * scaleY)),
          width: Math.min(bitmap.width, Math.ceil(found.width * scaleX)),
          height: Math.min(bitmap.height, Math.ceil(found.height * scaleY)),
        }
      : { x: 0, y: 0, width: bitmap.width, height: bitmap.height }

    const maxSide = 1600
    const outputScale = Math.min(1, maxSide / Math.max(crop.width, crop.height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(crop.width * outputScale))
    canvas.height = Math.max(1, Math.round(crop.height * outputScale))
    const context = canvas.getContext("2d", { willReadFrequently: true })
    if (!context) return { image: file, cropped: false }
    context.drawImage(bitmap, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height)
    enhanceReceipt(context, canvas.width, canvas.height)

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"))
    if (!blob) return { image: file, cropped: false }
    return { image: blob, cropped: Boolean(found) }
  } finally {
    bitmap.close()
  }
}
