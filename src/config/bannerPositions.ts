// Posiciones fijas de banner en el carrusel del Home.
// El `id` es el valor que se guarda en el campo `name` del banner del backend,
// de modo que cada banner se posiciona según la posición elegida en el admin.
export interface BannerPosition {
  id: string
  label: string
  description: string
}

export const BANNER_POSITIONS: BannerPosition[] = [
  {
    id: 'banner-principal',
    label: '1 · Banner principal',
    description: 'Slide 1 del carrusel del Home (imagen a pantalla completa)',
  },
  {
    id: 'banner-somos',
    label: '2 · Somos Maranatha',
    description: 'Slide 2 del carrusel del Home (Un mensaje de Salvación)',
  },
  {
    id: 'banner-ayuda',
    label: '3 · Ayuda social',
    description: 'Slide 3 del carrusel del Home (Ayuda social que lleva esperanza)',
  },
  {
    id: 'banner-familia',
    label: '4 · Haz parte de la familia',
    description: 'Slide 4 del carrusel del Home (Tu apoyo cambia vidas)',
  },
]

export const getBannerPositionLabel = (name: string): string => {
  const position = BANNER_POSITIONS.find((p) => p.id === name)
  return position?.label || name || '—'
}

export const getBannerPositionIndex = (name: string): number => {
  const index = BANNER_POSITIONS.findIndex((p) => p.id === name)
  return index === -1 ? 0 : index + 1
}
