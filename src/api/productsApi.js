// API/mock-слой: данные берутся из JSON, как в предыдущей учебной работе.
const PRODUCTS_URL = '/products.json';
export async function getProducts() {
  const response = await fetch(PRODUCTS_URL);
  if (!response.ok) throw new Error(`Ошибка HTTP: ${response.status}`);
  return response.json();
}
export async function getProductById(productId) {
  const products = await getProducts();
  return products.find(product => String(product.id) === String(productId)) || null;
}
