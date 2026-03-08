import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { fetchCoffees, insertCoffee, deleteCoffee as deleteCoffeeRemote } from './lib/coffees'

export interface Coffee {
  id: string
  name: string
  roaster: string
  origin: string
  process: string
  roastLevel: 'light' | 'medium' | 'medium-dark' | 'dark'
  rating: number
  tastingNotes: string[]
  auraColor: string
  brewMethod: string
  elevation: string
  dateAdded: string
}

interface CoffeeStore {
  coffees: Coffee[]
  activeView: 'gallery' | 'studio'
  activeCoffeeIndex: number
  direction: number
  addCoffee: (coffee: Omit<Coffee, 'id' | 'dateAdded'>) => void
  removeCoffee: (id: string) => void
  setActiveView: (view: 'gallery' | 'studio') => void
  nextCoffee: () => void
  prevCoffee: () => void
  setActiveCoffeeIndex: (index: number) => void
  syncFromSupabase: () => Promise<void>
}

const SAMPLE_COFFEES: Coffee[] = [
  {
    id: '1',
    name: 'Yirgacheffe Kochere',
    roaster: 'Onyx Coffee Lab',
    origin: 'Ethiopia',
    process: 'Washed',
    roastLevel: 'light',
    rating: 4.8,
    tastingNotes: ['Jasmine', 'Bergamot', 'Peach'],
    auraColor: '#c4a35a',
    brewMethod: 'V60',
    elevation: '1,850m',
    dateAdded: '2024-12-15',
  },
  {
    id: '2',
    name: 'Gesha Village Lot 74',
    roaster: 'SEY Coffee',
    origin: 'Panama',
    process: 'Natural',
    roastLevel: 'light',
    rating: 5.0,
    tastingNotes: ['Champagne', 'Mango', 'Rose'],
    auraColor: '#e8637a',
    brewMethod: 'Chemex',
    elevation: '1,700m',
    dateAdded: '2024-11-22',
  },
  {
    id: '3',
    name: 'Huila Supremo',
    roaster: 'Counter Culture',
    origin: 'Colombia',
    process: 'Honey',
    roastLevel: 'medium',
    rating: 4.5,
    tastingNotes: ['Caramel', 'Orange', 'Dark Chocolate'],
    auraColor: '#d4854a',
    brewMethod: 'Aeropress',
    elevation: '1,600m',
    dateAdded: '2024-10-08',
  },
  {
    id: '4',
    name: 'Sidama Bensa',
    roaster: 'Tim Wendelboe',
    origin: 'Ethiopia',
    process: 'Anaerobic Natural',
    roastLevel: 'light',
    rating: 4.9,
    tastingNotes: ['Blueberry', 'Wine', 'Cinnamon'],
    auraColor: '#7b5ea7',
    brewMethod: 'Kalita Wave',
    elevation: '2,200m',
    dateAdded: '2024-09-30',
  },
  {
    id: '5',
    name: 'Finca El Paraíso',
    roaster: 'Manhattan Coffee',
    origin: 'Colombia',
    process: 'Double Anaerobic',
    roastLevel: 'medium',
    rating: 4.7,
    tastingNotes: ['Strawberry', 'Vanilla', 'Honey'],
    auraColor: '#c75b7a',
    brewMethod: 'V60',
    elevation: '1,950m',
    dateAdded: '2024-08-14',
  },
  {
    id: '6',
    name: 'Burundi Kibira',
    roaster: 'George Howell',
    origin: 'Burundi',
    process: 'Washed',
    roastLevel: 'light',
    rating: 4.6,
    tastingNotes: ['Lemon', 'Black Tea', 'Brown Sugar'],
    auraColor: '#5a9e6f',
    brewMethod: 'French Press',
    elevation: '1,750m',
    dateAdded: '2024-07-20',
  },
  {
    id: '7',
    name: 'Guatemala Antigua',
    roaster: 'Intelligentsia',
    origin: 'Guatemala',
    process: 'Washed',
    roastLevel: 'medium-dark',
    rating: 4.3,
    tastingNotes: ['Cocoa', 'Almond', 'Dried Fig'],
    auraColor: '#8b6f4e',
    brewMethod: 'Espresso',
    elevation: '1,500m',
    dateAdded: '2024-06-12',
  },
  {
    id: '8',
    name: 'Kenya Nyeri AA',
    roaster: 'Heart Coffee',
    origin: 'Kenya',
    process: 'Washed',
    roastLevel: 'light',
    rating: 4.7,
    tastingNotes: ['Blackcurrant', 'Tomato', 'Grapefruit'],
    auraColor: '#c94c4c',
    brewMethod: 'Clever Dripper',
    elevation: '1,900m',
    dateAdded: '2024-05-18',
  },
  {
    id: '9',
    name: 'Monsoon Malabar',
    roaster: 'Blue Tokai',
    origin: 'India',
    process: 'Monsooned',
    roastLevel: 'medium-dark',
    rating: 4.4,
    tastingNotes: ['Spice', 'Dark Chocolate', 'Cedar'],
    auraColor: '#b87333',
    brewMethod: 'French Press',
    elevation: '1,100m',
    dateAdded: '2024-04-25',
  },
]

export const useCoffeeStore = create<CoffeeStore>()(
  persist(
    (set) => ({
      coffees: SAMPLE_COFFEES,
      activeView: 'gallery',
      activeCoffeeIndex: 0,
      direction: 0,
      addCoffee: (coffee) => {
        const localCoffee: Coffee = {
          ...coffee,
          id: crypto.randomUUID(),
          dateAdded: new Date().toISOString().split('T')[0],
        }
        set((state) => ({
          coffees: [localCoffee, ...state.coffees],
          activeCoffeeIndex: 0,
        }))
        // Sync to Supabase in background
        insertCoffee(coffee).then((remote) => {
          if (remote) {
            set((state) => ({
              coffees: state.coffees.map((c) => (c.id === localCoffee.id ? remote : c)),
            }))
          }
        })
      },
      removeCoffee: (id) => {
        set((state) => {
          const newCoffees = state.coffees.filter((c) => c.id !== id)
          return {
            coffees: newCoffees,
            activeCoffeeIndex: Math.min(state.activeCoffeeIndex, newCoffees.length - 1),
          }
        })
        // Sync to Supabase in background
        deleteCoffeeRemote(id)
      },
      setActiveView: (view) => set({ activeView: view }),
      nextCoffee: () =>
        set((state) => ({
          activeCoffeeIndex: (state.activeCoffeeIndex + 1) % state.coffees.length,
          direction: 1,
        })),
      prevCoffee: () =>
        set((state) => ({
          activeCoffeeIndex: (state.activeCoffeeIndex - 1 + state.coffees.length) % state.coffees.length,
          direction: -1,
        })),
      setActiveCoffeeIndex: (index) => set({ activeCoffeeIndex: index, direction: 0 }),
      syncFromSupabase: async () => {
        const remote = await fetchCoffees()
        if (remote && remote.length > 0) {
          set({ coffees: remote, activeCoffeeIndex: 0 })
        }
      },
    }),
    { name: 'bean-vault-storage' },
  ),
)

// Attempt Supabase sync on app load
useCoffeeStore.getState().syncFromSupabase()
