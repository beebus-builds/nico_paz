import { NextResponse } from 'next/server';
import { getProducts, createProduct } from '@/lib/products';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  let products = await getProducts();
  const category = searchParams.get('category');
  const featured = searchParams.get('featured');
  if (category) products = products.filter((p) => p.category === category);
  if (featured === 'true') products = products.filter((p) => p.featured);
  return NextResponse.json(products);
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  if (!body.title || !body.price) {
    return NextResponse.json({ error: 'Title and price are required' }, { status: 400 });
  }
  return NextResponse.json(await createProduct(body), { status: 201 });
}
