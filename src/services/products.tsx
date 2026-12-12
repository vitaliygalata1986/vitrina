import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_URL } from '../config';
import type { GoodsItemProps } from '../components/GoodsItem/GoodsItem.props';

type ShopCosmetic = {
	name: string;
	description?: string;
	images?: {
		featured?: string;
		icon?: string;
		large?: string;
		small?: string;
	};
};

type ShopEntry = {
	offerId: string;
	devName: string;
	finalPrice: number;
	bundle?: { name: string; info?: string; image?: string };
	newDisplayAsset?: { renderImages?: { image: string }[] };
	brItems?: ShopCosmetic[];
	instruments?: ShopCosmetic[];
	cars?: ShopCosmetic[];
	legoKits?: ShopCosmetic[];
	tracks?: { title: string; artist?: string; albumArt?: string }[];
};

type GoodsResponse = { data: { entries: ShopEntry[] } };

function toGoodsItem(entry: ShopEntry): GoodsItemProps {
	const cosmetic = entry.brItems?.[0] ?? entry.instruments?.[0] ??
		entry.cars?.[0] ?? entry.legoKits?.[0];
	const track = entry.tracks?.[0];

	return {
		id: entry.offerId,
		displayName: entry.bundle?.name || cosmetic?.name || track?.title || entry.devName,
		displayDescription: entry.bundle?.info || cosmetic?.description || track?.artist || '',
		priceProduct: entry.finalPrice,
		imageUrl: entry.bundle?.image ||
			entry.newDisplayAsset?.renderImages?.[0]?.image ||
			cosmetic?.images?.featured ||
			cosmetic?.images?.icon ||
			cosmetic?.images?.large ||
			cosmetic?.images?.small ||
			track?.albumArt
	};
}

export const productsApi = createApi({
	reducerPath: 'productsApi',
	baseQuery: fetchBaseQuery({ baseUrl: API_URL }),
	endpoints: (builder) => ({
		getProducts: builder.query<GoodsItemProps[], void>({
			query: () => ({ url: '', params: { language: 'en' } }),
			transformResponse: ({ data }: GoodsResponse) => data.entries.map(toGoodsItem)
		})
	})
});

export const { useGetProductsQuery } = productsApi;

/*
  Это кусок кода с RTK Query (часть Redux Toolkit), который создает “мини-клиент” для запросов к API. Давай разберём почти построчно, что тут происходит.

  1) Типы и настройки

  createApi и fetchBaseQuery — это функции из RTK Query.
  API_URL — базовый адрес сервера, куда ходим за данными.
  GoodsItemProps — тип данных для карточки товара.
  ShopEntry — предложение магазина в формате Fortnite-API.
  GoodsResponse — тип ответа, где предложения лежат в data.entries.

  То есть сервер отвечает примерно так:
  {
    "data": {
      "entries": [
        { "offerId": "...", "finalPrice": 500 }
      ]
    }
  }

  2) Создание API-слайса
  export const productsApi = createApi({
    .........

  reducerPath: 'productsApi'
  Имя “среза” в Redux-сторе. В сторе будет ветка state.productsApi.

  baseQuery: fetchBaseQuery({...})
  fetchBaseQuery — это обёртка над fetch, которая:

    - добавляет базовый URL,
    - автоматически сериализует параметры,
    - возвращает данные в удобном виде для RTK Query.

    baseUrl — всё, что ты укажешь в query().url, будет подставляться относительно этого базового URL.
      - Запрос к магазину выполняется без ключа.

    endpoints: (builder) => ({ ... })
    Здесь описываются конкретные запросы (endpoints) к API.
    Это один endpoint — getProducts.

    builder.query<GoodsItemProps[], void>:
      Первый тип <GoodsItemProps[]> — какой тип данных будет возвращаться в компонент (после transformResponse).
      Второй тип void — какой тип аргумента принимает этот запрос (здесь ничего не нужно передавать, поэтому void).

    query: () => ({ ... })
    Функция, которая говорит RTK Query, как формировать сам HTTP-запрос.
      url: '' — значит фактический URL будет API_URL + '' → просто API_URL.
      params: { language: 'en' } — язык названий и описаний.
        GET {API_URL}?language=en

    transformResponse: ({ data }: GoodsResponse) => data.entries.map(toGoodsItem)
    transformResponse:
      принимает “сырой” ответ от сервера res,
      преобразует предложения в карточки с названием, описанием, изображением и актуальной ценой.
    То есть в data в компоненте ты сразу получаешь GoodsItemProps[].

    3. Хук для компонентов
    export const { useGetProductsQuery } = productsApi;
      RTK Query автоматически генерирует React-хуки для каждого endpoint’а:
      для getProducts → хук useGetProductsQuery.

*/

/*
  1. Когда компонент монтируется:
    useGetProductsQuery() триггерит запрос:
      Делает GET-запрос к API_URL?language=en без ключа.
  2. transformResponse преобразует data.entries в массив карточек.
  3. Redux сохраняет результат в state.productsApi.
  4. Хук отдает в компонент:
    data — товары (GoodsItemProps[]),
    isLoading — состояние загрузки,
    isError — признак ошибки.
*/
