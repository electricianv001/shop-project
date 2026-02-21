import { api } from "./http";

export type Comment = {
  id: number;
  productId: number;
  title: string;
  email: string;
  text: string;
  createdAt?: string;
};

export type SimilarProduct = {
  id: number;
  title: string;
  description: string;
  price: number;
};

export type Product = {
  id: number;
  title: string;
  description: string;
  price: number;
  preview?: string | null;
  comments?: Comment[];
  similar?: SimilarProduct[];
  commentsCount?: number;
};

// то, что реально приходит из твоего API (MySQL)
type BackendProduct = {
  id: number;
  name: string;
  description: string;
  price: string | number;
  preview?: string | null;
  created_at?: string;
};

function mapProduct(p: BackendProduct): Product {
  return {
    id: p.id,
    title: p.name,
    description: p.description ?? "",
    price: Number(p.price) || 0,
    preview: p.preview ?? null,
  };
}

export async function getProducts(): Promise<Product[]> {
  const { data } = await api.get<BackendProduct[]>("/products");
  return data.map(mapProduct);
}

export async function getProduct(id: number): Promise<Product> {
  const { data } = await api.get<BackendProduct>(`/products/${id}`);
  return mapProduct(data);
}

// Если у тебя комментариев пока нет в API — можно оставить заглушку или удалить.
// Я оставляю, чтобы проект не падал.
export async function addComment(
  productId: number,
  payload: Pick<Comment, "title" | "email" | "text">
): Promise<Comment> {
  const { data } = await api.post<Comment>(`/products/${productId}/comments`, payload);
  return data;
}

// CRUD (если у тебя в API есть POST/PUT/DELETE)
export async function createProduct(payload: { title: string; description: string; price: number; preview?: string | null }): Promise<Product> {
  const { data } = await api.post<BackendProduct>("/products", {
    name: payload.title,
    description: payload.description,
    price: payload.price,
    preview: payload.preview ?? null,
  });
  return mapProduct(data);
}

export async function updateProduct(id: number, payload: Partial<{ title: string; description: string; price: number; preview?: string | null }>): Promise<Product> {
  const { data } = await api.put<BackendProduct>(`/products/${id}`, {
    name: payload.title,
    description: payload.description,
    price: payload.price,
    preview: payload.preview ?? null,
  });
  return mapProduct(data);
}

export async function deleteProduct(id: number): Promise<void> {
  await api.delete(`/products/${id}`);
}