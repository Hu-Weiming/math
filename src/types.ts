export type Category = 'geometry' | 'solid' | 'fractals' | 'curves' | 'probability' | 'games' | 'puzzles'
export type Topic = {
  id: string
  category: Category
  title: string
  summary: string
  level: 1 | 2 | 3
  steps: [string, string, string]
  formula?: string
  code?: string
  tags?: string[]
}
