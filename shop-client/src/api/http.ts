import axios from "axios";

/*
  В production мы работаем через Express (порт 3001),
  поэтому используем относительный baseURL.
  Это убирает CORS полностью.
*/

export const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

/*
  Нормализация пути к картинке.
  Если приходит абсолютная ссылка — оставляем.
  Если /images/... — берётся из public/images
*/
export function normalizeImgSrc(src?: string | null) {
  if (!src) return "/images/placeholder.png";

  const s = String(src).trim();
  if (!s) return "/images/placeholder.png";

  if (s.startsWith("http://") || s.startsWith("https://")) {
    return s;
  }

  return s;
}