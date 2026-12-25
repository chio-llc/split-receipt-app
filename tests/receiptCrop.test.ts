import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { findReceiptCrop } from "../src/lib/receiptCrop.ts"

function fill(
  data: Uint8ClampedArray,
  width: number,
  x: number,
  y: number,
  boxWidth: number,
  boxHeight: number,
  color: [number, number, number],
) {
  for (let row = y; row < y + boxHeight; row += 1) {
    for (let col = x; col < x + boxWidth; col += 1) {
      const index = (row * width + col) * 4
      data[index] = color[0]
      data[index + 1] = color[1]
      data[index + 2] = color[2]
      data[index + 3] = 255
    }
  }
}

function photo(width: number, height: number, background: [number, number, number]) {
  const data = new Uint8ClampedArray(width * height * 4)
  fill(data, width, 0, 0, width, height, background)
  return data
}

describe("findReceiptCrop", () => {
  it("crops to the receipt and leaves the table outside", () => {
    const width = 400
    const height = 560
    const data = photo(width, height, [62, 42, 28])
    fill(data, width, 90, 70, 210, 400, [246, 244, 236])
    for (let row = 110; row < 420; row += 28) {
      fill(data, width, 112, row, 120, 8, [28, 28, 28])
      fill(data, width, 250, row, 28, 8, [28, 28, 28])
    }
    fill(data, width, 16, 18, 70, 10, [230, 230, 230])
    fill(data, width, 300, 500, 80, 12, [220, 220, 220])

    const crop = findReceiptCrop(data, width, height)
    assert.ok(crop)
    assert.ok(crop.x > 40)
    assert.ok(crop.y > 30)
    assert.ok(crop.x + crop.width < 350)
    assert.ok(crop.y + crop.height < 520)
    assert.ok(crop.x <= 90)
    assert.ok(crop.y <= 70)
    assert.ok(crop.x + crop.width >= 300)
    assert.ok(crop.y + crop.height >= 470)
  })

  it("keeps a receipt that already fills the photo", () => {
    const width = 320
    const height = 480
    const data = photo(width, height, [248, 246, 240])
    for (let row = 40; row < 420; row += 26) {
      fill(data, width, 28, row, 180, 7, [24, 24, 24])
    }
    const crop = findReceiptCrop(data, width, height)
    if (crop) {
      assert.ok(crop.x <= 28)
      assert.ok(crop.y <= 40)
      assert.ok(crop.x + crop.width >= 208)
      assert.ok(crop.y + crop.height >= 420)
    }
  })

  it("keeps a price beside the receipt out of the crop", () => {
    const width = 400
    const height = 560
    const data = photo(width, height, [62, 42, 28])
    fill(data, width, 90, 70, 210, 400, [246, 244, 236])
    for (let row = 110; row < 420; row += 28) {
      fill(data, width, 112, row, 120, 8, [28, 28, 28])
    }
    fill(data, width, 312, 240, 70, 12, [230, 226, 214])

    const crop = findReceiptCrop(data, width, height)
    assert.ok(crop)
    assert.ok(crop.x + crop.width < 312)
  })

  it("does not crop a photo with no receipt paper", () => {
    const width = 280
    const height = 280
    const data = photo(width, height, [40, 70, 48])
    assert.equal(findReceiptCrop(data, width, height), null)
  })
})
