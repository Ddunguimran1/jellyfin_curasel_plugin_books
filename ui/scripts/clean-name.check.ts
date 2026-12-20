// Run: node scripts/clean-name.check.ts
import assert from "node:assert/strict"
import { cleanName, titleCase } from "../src/lib/clean-name.ts"

assert.deepEqual(cleanName("_OceanofPDF.com_Range_Why_Generalists_Triumph_-_DAVID_EPSTEIN"), ["Range", "Why Generalists Triumph", "David Epstein"])
assert.deepEqual(cleanName("Mans Search for Meaning"), ["Man's Search for Meaning", "", "Viktor Frankl"])
assert.deepEqual(cleanName("sapiens a brief history_-_yuval noah harari (1)"), ["Sapiens", "a brief history", "Yuval Noah Harari"])
assert.equal(titleCase("The Lessons of History"), "The Lessons of History")
console.log("clean-name: ok")
