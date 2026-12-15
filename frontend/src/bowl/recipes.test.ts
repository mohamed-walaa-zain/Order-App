import { test } from "node:test"
import assert from "node:assert/strict"
import { KINDS, recipeFor } from "./recipes.ts"

test("a dish is made of what its description says", () => {
  assert.deepEqual(
    recipeFor("Koshari Bowl Rice, lentils, pasta, chickpeas, and spicy tomato sauce.").sort(),
    ["chickpea", "chili", "herb", "lentil", "macaroni", "onion", "rice", "tomato"],
  )
  assert.ok(recipeFor("Om Ali Warm Egyptian pastry pudding with nuts").includes("nut"))
})

test("unknown dishes still get a stable, non-empty bowl", () => {
  for (const name of ["", "Chef special", "كشري", "Cola"]) {
    const recipe = recipeFor(name)
    assert.ok(recipe.length >= 2)
    assert.ok(recipe.every((kind) => KINDS.includes(kind)))
    assert.deepEqual(recipe, recipeFor(name))
  }
})
