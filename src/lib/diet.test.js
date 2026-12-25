import { describe, it, expect } from 'vitest'
import { RICE } from '../data/recipes.js'
import { dietTags, matchesDiet } from './diet.js'

const dish = (...items) => ({ ingredients: items.map((item) => ({ item })) })

describe('dietTags (derived from ingredients)', () => {
  it('tags a fish dish pescatarian only', () => {
    expect(dietTags(dish('salmon', 'miso'))).toEqual(['pescatarian'])
  })

  it('tags a plant-only, gluten-free dish with the full stack', () => {
    expect(dietTags(dish('tofu', 'garlic'))).toEqual([
      'pescatarian',
      'vegetarian',
      'vegan',
      'gluten-free',
    ])
  })

  it('lets egg/dairy be vegetarian but not vegan; soy sauce removes gluten-free', () => {
    expect(dietTags(dish('egg', 'rice', 'soy'))).toEqual(['pescatarian', 'vegetarian'])
  })

  it('never tags a chicken dish pescatarian/vegetarian/vegan', () => {
    expect(dietTags(dish('chickenthigh', 'stock'))).toEqual(['gluten-free'])
  })

  it('treats chicken stock as meat, not vegetarian', () => {
    expect(dietTags(dish('rice', 'stock', 'spinach'))).toEqual(['gluten-free'])
  })

  it('tags beef and pork dishes as meat only', () => {
    expect(dietTags(dish('steak', 'garlic'))).toEqual(['gluten-free'])
    expect(dietTags(dish('porkchop', 'soy'))).toEqual([]) // soy → not gluten-free
  })

  it('never tags a farro dish gluten-free (farro is a wheat)', () => {
    expect(dietTags(dish('farro', 'garlic'))).toEqual(['pescatarian', 'vegetarian', 'vegan'])
    const mushroomFarro = RICE.find((d) => d.id === 'r-farro-mushroom')
    expect(matchesDiet(mushroomFarro, 'gluten-free')).toBe(false)
  })

  it('never tags an oat dish gluten-free (only certified oats are)', () => {
    expect(dietTags(dish('oats', 'maple'))).toEqual(['pescatarian', 'vegetarian', 'vegan'])
    const mapleOats = RICE.find((d) => d.id === 'r-maple-oats')
    expect(matchesDiet(mapleOats, 'gluten-free')).toBe(false)
  })
})

describe('matchesDiet', () => {
  it('passes every dish for the "all" filter', () => {
    expect(matchesDiet(dish('chicken'), 'all')).toBe(true)
  })

  it('matches when the dish carries the requested tag', () => {
    expect(matchesDiet(dish('tofu'), 'vegan')).toBe(true)
    expect(matchesDiet(dish('salmon'), 'vegan')).toBe(false)
  })
})
