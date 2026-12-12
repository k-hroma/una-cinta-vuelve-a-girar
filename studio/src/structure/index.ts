import type {StructureResolver} from 'sanity/structure'

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Contenido')
    .items([
      S.listItem()
        .title('La película')
        .child(
          S.document()
            .schemaType('video')
            .documentId('28a992f9-0640-4570-bf39-427e954ece91')
            .title('La película'),
        ),
      S.divider(),
      ...S.documentTypeListItems().filter((listItem) => listItem.getId() !== 'video'),
    ])