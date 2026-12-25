import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { allocateCents } from "../src/lib/allocate.ts"
import { emojiForName, iconKeyForName, itemMarks } from "../src/lib/itemIcon.ts"
import { parseReceipt, receiptCharges } from "../src/lib/parseReceipt.ts"
import { decodeBill, encodeBill } from "../src/lib/shareBill.ts"
import { SAMPLE_RECEIPT_TEXT } from "../src/lib/sample.ts"
import { settleBill, splitBetweenLabel } from "../src/lib/settle.ts"

describe("parseReceipt", () => {
  it("pulls items, tax, and tip off a diner check", () => {
    const parsed = parseReceipt(SAMPLE_RECEIPT_TEXT)
    assert.deepEqual(
      parsed.items.map((item) => item.name),
      ["Burger", "Fries", "Iced tea", "Slice of pie"],
    )
    assert.equal(parsed.items.reduce((sum, item) => sum + item.priceCents, 0), 2775)
    assert.equal(parsed.taxCents, 222)
    assert.equal(parsed.tipCents, 500)
    assert.deepEqual(receiptCharges(parsed), {
      taxMode: "amount",
      taxAmountCents: 222,
      taxPercent: 0,
      tipMode: "amount",
      tipAmountCents: 500,
      tipPercent: 0,
    })
    assert.equal(parsed.subtotalCents, 2775)
    assert.equal(parsed.totalCents, 3497)
  })

  it("keeps the last price, ignores dates, and reads a percent tax", () => {
    const parsed = parseReceipt(`2 x Latte        4.50 9.00
Croissant ........ 3.50
12.17.2026
Tax 8.5% 1.06
TOTAL 13.56
`)
    assert.deepEqual(parsed.items, [
      { name: "Latte", priceCents: 900 },
      { name: "Croissant", priceCents: 350 },
    ])
    assert.equal(parsed.taxCents, 106)
    assert.equal(parsed.totalCents, 1356)
  })

  it("treats a parenthetical coupon as a discount", () => {
    const parsed = parseReceipt(`Salad 12.00
Coupon (2.00)
Subtotal 10.00
`)
    assert.equal(parsed.items[1].priceCents, -200)
    assert.equal(parsed.subtotalCents, 1000)
  })

  it("keeps a subtotal out of the items when the price is on the next line", () => {
    const parsed = parseReceipt(`Burger
14.00
Fries
4.50
Subtotal
18.50
Tax
1.48
Total
19.98
`)
    assert.deepEqual(
      parsed.items.map((item) => item.name),
      ["Burger", "Fries"],
    )
    assert.equal(parsed.subtotalCents, 1850)
    assert.equal(parsed.taxCents, 148)
    assert.equal(parsed.totalCents, 1998)
  })

  it("does not add a subtotal amount line as an item", () => {
    const parsed = parseReceipt(`Burger 14.00
Fries 4.50
Subtotal Amount 18.50
Sales Tax 1.48
Total Due 19.98
`)
    assert.deepEqual(
      parsed.items.map((item) => item.name),
      ["Burger", "Fries"],
    )
    assert.equal(parsed.subtotalCents, 1850)
    assert.equal(parsed.taxCents, 148)
  })

  it("leaves tax and tip at zero when the receipt does not list them", () => {
    const parsed = parseReceipt(`Burger 14.00
Fries 4.50
Total 18.50
`)
    assert.equal(parsed.taxCents, null)
    assert.equal(parsed.tipCents, null)
    assert.deepEqual(receiptCharges(parsed), {
      taxMode: "percent",
      taxAmountCents: 0,
      taxPercent: 0,
      tipMode: "percent",
      tipAmountCents: 0,
      tipPercent: 0,
    })
  })

  it("reads a receipt when names and prices are in separate columns", () => {
    const parsed = parseReceipt(`2 Annam Ceviche
2 Large Grilled Branzino
Rice
Deboned
2 Grilled Cornish Hen- Whole
Rice
3 Ora King Salmon Clay Pot
Rice
1 Shiitake Mushroom Clay Pot
Rice
Together
8 Vietnamese Herbal Tea
$36.00
$150.00
$72.00
$120.00
$26.00
$40,00
Subtotal
$444.00
Tax
$36.63
total
$480.63
Amount
$480,63
+ Tip:
86.00
= Total:
566.63
`)
    assert.deepEqual(
      parsed.items.map((item) => [item.name, item.priceCents]),
      [
        ["2 Annam Ceviche", 3600],
        ["2 Large Grilled Branzino · Rice · Deboned", 15000],
        ["2 Grilled Cornish Hen- Whole · Rice", 7200],
        ["3 Ora King Salmon Clay Pot · Rice", 12000],
        ["1 Shiitake Mushroom Clay Pot · Rice · Together", 2600],
        ["8 Vietnamese Herbal Tea", 4000],
      ],
    )
    assert.equal(parsed.subtotalCents, 44400)
    assert.equal(parsed.taxCents, 3663)
    assert.equal(parsed.tipCents, 8600)
    assert.equal(parsed.totalCents, 56663)
    assert.equal(
      parsed.items.reduce((sum, item) => sum + item.priceCents, 0),
      44400,
    )
  })

  it("expands short names from the restaurant and the other lines", () => {
    const coffee = parseReceipt(`Joe's Coffee
Lat 4.50
Drip 2.75
`)
    assert.equal(coffee.place, "Joe's Coffee")
    assert.deepEqual(
      coffee.items.map((item) => item.name),
      ["Latte", "Coffee"],
    )

    const counter = parseReceipt(`Burger Barn
Lg Fry 3.50
Chk Sand 8.00
`)
    assert.deepEqual(
      counter.items.map((item) => item.name),
      ["Large Fries", "Chicken Sandwich"],
    )
    assert.equal(emojiForName("Burger combo"), "🍔")
    assert.equal(emojiForName("Deluxe king room"), "🛏️")
    assert.equal(emojiForName("Cheese fries"), "🍟")
    assert.equal(emojiForName("Mystery fee"), emojiForName("Mystery fee"))
    assert.ok(emojiForName("Mystery fee").length > 0)
    assert.ok(emojiForName("Airport shuttle").length > 0)
  })
})

describe("shareBill", () => {
  it("round-trips people, lines, and tax through a link payload", () => {
    const bill = {
      people: [{ id: "a", name: "Person 1", color: "#b42318" }],
      items: [{ id: "1", name: "Dumpling", priceCents: 800, assignees: ["a"], emoji: "🥟", marker: null }],
      taxMode: "amount" as const,
      taxAmountCents: 64,
      taxPercent: 0,
      tipMode: "percent" as const,
      tipAmountCents: 0,
      tipPercent: 18,
      tipBase: "subtotal" as const,
      place: "Joe's",
    }
    const decoded = decodeBill(encodeBill(bill))
    assert.equal(decoded?.items[0].name, "Dumpling")
    assert.equal(decoded?.items[0].emoji, "🥟")
    assert.equal(decoded?.taxAmountCents, 64)
    assert.equal(decoded?.place, "Joe's")
  })
})

describe("allocateCents", () => {
  it("gives leftover pennies to the larger fraction", () => {
    assert.deepEqual(allocateCents(100, [1, 1, 1]), [34, 33, 33])
  })
})

describe("settleBill", () => {
  it("splits a shared item and the receipt tax without losing a cent", () => {
    const settlement = settleBill({
      people: [
        { id: "a", name: "Person 1", color: "#000" },
        { id: "b", name: "Person 2", color: "#111" },
      ],
      items: [
        { id: "1", name: "Burger", priceCents: 1000, assignees: ["a"] },
        { id: "2", name: "Pie", priceCents: 100, assignees: ["a", "b"] },
        { id: "3", name: "Tea", priceCents: 325, assignees: [] },
      ],
      taxMode: "amount",
      taxAmountCents: 115,
      taxPercent: 0,
      tipMode: "percent",
      tipAmountCents: 0,
      tipPercent: 20,
      tipBase: "subtotal",
    })

    const peopleTotal = settlement.people.reduce((sum, person) => sum + person.totalCents, 0)
    const unassigned =
      settlement.unassignedItemCents + settlement.unassignedTaxCents + settlement.unassignedTipCents
    assert.equal(peopleTotal + unassigned, settlement.itemSubtotalCents + settlement.taxCents + settlement.tipCents)
    assert.equal(settlement.unassignedItemCents, 325)
    assert.equal(settlement.people[0].itemCents + settlement.people[1].itemCents, 1100)
    assert.equal(settlement.people[0].itemCents, 1000 + 50)
    assert.equal(settlement.people[1].itemCents, 50)
  })
})

describe("splitBetweenLabel", () => {
  it("names everyone on a shared line and stays quiet for one person", () => {
    assert.equal(splitBetweenLabel(["Person 1"]), null)
    assert.equal(splitBetweenLabel(["Person 1", "Person 2"]), "Split between Person 1 and Person 2")
    assert.equal(
      splitBetweenLabel(["Person 1", "Person 2", "Person 3"]),
      "Split between Person 1, Person 2, and Person 3",
    )
  })
})

describe("itemMarks", () => {
  it("gives two fries different colors and leaves a single burger alone", () => {
    const items = [
      { id: "1", name: "Fries", priceCents: 450, assignees: ["a", "b"] },
      { id: "2", name: "Fries", priceCents: 450, assignees: ["c", "d", "e"] },
      { id: "3", name: "Burger", priceCents: 1400, assignees: ["a"] },
    ]
    assert.equal(iconKeyForName("Fries"), "fries")
    assert.equal(iconKeyForName("Slice of pie"), "dessert")
    assert.equal(emojiForName("Iced tea"), "🧋")
    assert.equal(emojiForName("Hot tea"), "🍵")
    assert.equal(emojiForName("Tea"), "🍵")
    assert.equal(emojiForName("Coke"), "🥤")
    assert.equal(emojiForName("Mango smoothie"), "🍹")
    assert.equal(emojiForName("Chicken sandwich"), "🥪")
    assert.equal(emojiForName("Side of slaw"), "🥗")
    assert.equal(emojiForName("Dumpling"), "🥟")
    assert.equal(emojiForName("Pork dumplings"), "🥟")
    assert.equal(emojiForName("dump"), "🥟")
    assert.equal(emojiForName("dumnpling"), "🥟")
    assert.equal(emojiForName("frise"), "🍟")
    assert.equal(emojiForName("burgr"), "🍔")
    assert.equal(emojiForName("rocket"), "🚀")
    assert.equal(emojiForName("rocke"), "🚀")
    assert.equal(emojiForName("dog"), "🐕")
    assert.equal(emojiForName("automobile"), "🚗")
    assert.notEqual(emojiForName("Side of slaw"), "🧋")
    const marks = itemMarks(items)
    assert.equal(marks[0].emoji, "🍟")
    assert.equal(marks[1].emoji, "🍟")
    assert.equal(marks[2].emoji, "🍔")
    assert.equal(marks[0].color, "#2563eb")
    assert.equal(marks[0].shape, "🔵")
    assert.equal(marks[0].colorName, "blue")
    assert.equal(marks[1].shape, "🔴")
    assert.equal(marks[1].color, "#dc2626")
    assert.equal(marks[1].colorName, "red")
    assert.equal(marks[2].color, null)
  })
})
