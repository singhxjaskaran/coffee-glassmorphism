import { supabase, isSupabaseConfigured } from './supabase'
import type { Coffee } from '../store'

// ─── Snake ↔ camelCase mapping ───

interface CoffeeRow {
  id: string
  name: string
  roaster: string
  origin: string
  process: string
  roast_level: string
  rating: number
  tasting_notes: string[]
  aura_color: string
  brew_method: string
  elevation: string
  date_added: string
}

function rowToCoffee(row: CoffeeRow): Coffee {
  return {
    id: row.id,
    name: row.name,
    roaster: row.roaster,
    origin: row.origin,
    process: row.process,
    roastLevel: row.roast_level as Coffee['roastLevel'],
    rating: Number(row.rating),
    tastingNotes: row.tasting_notes,
    auraColor: row.aura_color,
    brewMethod: row.brew_method,
    elevation: row.elevation,
    dateAdded: row.date_added,
  }
}

function coffeeToRow(coffee: Omit<Coffee, 'id' | 'dateAdded'>) {
  return {
    name: coffee.name,
    roaster: coffee.roaster,
    origin: coffee.origin,
    process: coffee.process,
    roast_level: coffee.roastLevel,
    rating: coffee.rating,
    tasting_notes: coffee.tastingNotes,
    aura_color: coffee.auraColor,
    brew_method: coffee.brewMethod,
    elevation: coffee.elevation,
  }
}

// ─── Data access ───

export async function fetchCoffees(): Promise<Coffee[] | null> {
  if (!isSupabaseConfigured || !supabase) return null

  const { data, error } = await supabase
    .from('coffees')
    .select('*')
    .order('date_added', { ascending: false })

  if (error) {
    console.warn('Supabase fetch failed, using local data:', error.message)
    return null
  }

  return (data as CoffeeRow[]).map(rowToCoffee)
}

export async function insertCoffee(
  coffee: Omit<Coffee, 'id' | 'dateAdded'>,
): Promise<Coffee | null> {
  if (!isSupabaseConfigured || !supabase) return null

  const { data, error } = await supabase
    .from('coffees')
    .insert(coffeeToRow(coffee))
    .select()
    .single()

  if (error) {
    console.warn('Supabase insert failed:', error.message)
    return null
  }

  return rowToCoffee(data as CoffeeRow)
}

export async function deleteCoffee(id: string): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false

  const { error } = await supabase.from('coffees').delete().eq('id', id)

  if (error) {
    console.warn('Supabase delete failed:', error.message)
    return false
  }

  return true
}
