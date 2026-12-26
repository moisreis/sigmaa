import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Mídia', plural: 'Mídias' },
  admin: { hideAPIURL: true, useAsTitle: 'alt', defaultColumns: ['alt', 'updatedAt'] },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      label: 'Texto alternativo',
      type: 'text',
      required: true,
      admin: {
        placeholder: 'Descreva a imagem',
        description: 'Descrição da imagem para acessibilidade e identificação.',
      },
    },
  ],
  upload: true,
}
