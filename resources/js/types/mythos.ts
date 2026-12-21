export type Category = 'creatures' | 'deities' | 'heroes';

export type Entry = {
    id: string;
    name: string;
    category: Category;
    description: string | null;
    image: string | null;
    thumbnail_url?: string | null;
    culture: string | null;
    source_url: string | null;
    favorite_id?: number | null;
};

export type Favorite = {
    favorite_id: number;
    wikidata_id: string;
    name: string;
    category: Category;
    image: string | null;
    description: string | null;
    culture: string | null;
    source_url: string | null;
    personal_note: string | null;
};

export type Paginated<T> = {
    data: T[];
    links: {
        first: string | null;
        last: string | null;
        prev: string | null;
        next: string | null;
    };
    meta: {
        current_page: number;
        last_page: number;
        total: number;
    };
};
