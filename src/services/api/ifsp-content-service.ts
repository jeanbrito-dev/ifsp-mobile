
import { z } from 'zod';

import {
  type CalendarEvent,
  type CalendarMonth,
  type DocumentsFilters,
  type IfspDocument,
  type Tribute,
} from '../../types/ifsp-content';
import { withLike, withReaction } from '../../utils/tribute-interactions';
import { apiClient } from './client';
import {
  DOCUMENT_CATEGORY_TO_ENUM,
  documentoWireSchema,
  eventoCalendarioWireSchema,
  homenagemWireSchema,
} from './ifsp-content-mappers';
import {
  mockCalendar,
  mockDocuments,
  mockTributes,
  mockUpdateTribute,
} from './ifsp-content-mocks';

// Rotas conforme os controllers efetivamente registrados na API.
const ENDPOINTS = {
  tributes: '/homenagens',
  calendar: '/calendario',
  documents: '/documentos',
} as const;

const USE_MOCKS = process.env.EXPO_PUBLIC_USE_MOCKS === 'true';

function unwrap(payload: unknown): unknown {
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    const record = payload as Record<string, unknown>;
    if ('data' in record) return record.data;
  }
  return payload;
}

type CollectionPage = {
  items: unknown[];
  totalPages: number;
};

function readCollectionPage(payload: unknown): CollectionPage {
  const value = unwrap(payload);

  if (Array.isArray(value)) {
    return { items: value, totalPages: 1 };
  }

  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const record = value as Record<string, unknown>;

    if (Array.isArray(record.items)) {
      const totalPages =
        typeof record.totalPages === 'number' &&
        Number.isFinite(record.totalPages)
          ? Math.max(1, record.totalPages)
          : 1;

      return {
        items: record.items,
        totalPages,
      };
    }
  }

  throw new Error('A API retornou um formato de lista inválido.');
}

async function fetchAllPages(
  endpoint: string,
  params: Record<string, string | number | undefined> = {},
): Promise<unknown[]> {
  const fetchPage = (page: number) =>
    apiClient.get<unknown>(endpoint, {
      params: {
        ...params,
        page,
        limit: 50,
      },
    });

  const firstResponse = await fetchPage(1);
  const firstPage = readCollectionPage(firstResponse.data);
  const items = [...firstPage.items];

  for (let page = 2; page <= firstPage.totalPages; page += 1) {
    const response = await fetchPage(page);
    items.push(...readCollectionPage(response.data).items);
  }

  return items;
}

const pad = (value: number) => String(value).padStart(2, '0');

// ---------- Homenagens ----------

export async function fetchTributes(): Promise<Tribute[]> {
  if (USE_MOCKS) return [...mockTributes];

  const items = await fetchAllPages(ENDPOINTS.tributes);

  return z.array(homenagemWireSchema).parse(items);
}

export async function fetchTribute(id: string): Promise<Tribute> {
  if (USE_MOCKS) {
    const found = mockTributes.find((item) => item.id === id);

    if (!found) throw new Error('Homenagem não encontrada');

    return found;
  }

  const { data } = await apiClient.get<unknown>(
    ENDPOINTS.tributes + '/' + id,
  );

  return homenagemWireSchema.parse(unwrap(data));
}

export async function setTributeLike(
  id: string,
  liked: boolean,
): Promise<void> {
  if (USE_MOCKS) {
    mockUpdateTribute(id, (tribute) => withLike(tribute, liked));
    return;
  }

  if (liked) {
    await apiClient.post(ENDPOINTS.tributes + '/' + id + '/like');
  } else {
    await apiClient.delete(ENDPOINTS.tributes + '/' + id + '/like');
  }
}

export async function setTributeReaction(
  id: string,
  emoji: string,
  active: boolean,
): Promise<void> {
  if (USE_MOCKS) {
    mockUpdateTribute(id, (tribute) =>
      withReaction(tribute, emoji, active),
    );
    return;
  }

  if (active) {
    await apiClient.post(
      ENDPOINTS.tributes + '/' + id + '/reactions',
      { emoji },
    );
  } else {
    await apiClient.delete(
      ENDPOINTS.tributes +
        '/' +
        id +
        '/reactions/' +
        encodeURIComponent(emoji),
    );
  }
}

// ---------- Calendário acadêmico ----------

export async function fetchAcademicCalendar({
  year,
  month,
}: CalendarMonth): Promise<CalendarEvent[]> {
  if (USE_MOCKS) {
    return mockCalendar({ year, month });
  }

  const { data } = await apiClient.get<unknown>(
    ENDPOINTS.calendar,
    {
      params: {
        ano: year,
        mes: month,
      },
    },
  );

  const events = z
    .array(eventoCalendarioWireSchema)
    .parse(unwrap(data));

  const first = year + '-' + pad(month) + '-01';
  const last = year + '-' + pad(month) + '-31';

  return events.filter(
    (event) =>
      event.startDate <= last &&
      (event.endDate ?? event.startDate) >= first,
  );
}

// ---------- Documentos e editais ----------

export async function fetchDocuments(
  filters: DocumentsFilters,
): Promise<IfspDocument[]> {
  if (USE_MOCKS) {
    const term = filters.search?.toLowerCase();

    return mockDocuments.filter(
      (item) =>
        (!filters.category ||
          item.category === filters.category) &&
        (!term || item.title.toLowerCase().includes(term)),
    );
  }

  const items = await fetchAllPages(ENDPOINTS.documents, {
    categoria: filters.category
      ? DOCUMENT_CATEGORY_TO_ENUM[filters.category]
      : undefined,
    busca: filters.search?.trim() || undefined,
  });

  return z
    .array(documentoWireSchema)
    .parse(items)
    .filter(({ ativo }) => ativo)
    .map(({ document }) => document)
    .filter((item) => {
      const term = filters.search?.trim().toLowerCase();

      return (
        (!filters.category ||
          item.category === filters.category) &&
        (!term ||
          item.title.toLowerCase().includes(term) ||
          item.description?.toLowerCase().includes(term))
      );
    })
    .sort((a, b) =>
      b.publishedAt.localeCompare(a.publishedAt),
    );
}

export async function fetchDocument(
  id: string,
): Promise<IfspDocument> {
  if (USE_MOCKS) {
    const found = mockDocuments.find((item) => item.id === id);

    if (!found) throw new Error('Documento não encontrado');

    return found;
  }

  const { data } = await apiClient.get<unknown>(
    ENDPOINTS.documents + '/' + id,
  );

  return documentoWireSchema.parse(unwrap(data)).document;
}
