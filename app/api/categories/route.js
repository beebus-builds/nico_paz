import { NextResponse } from 'next/server';
import { getProducts } from '@/lib/products';

export const dynamic = 'force-dynamic';

export async function GET() {
  const categories = [...new Set((await getProducts()).map((p) => p.category))];
  return NextResponse.json(categories);
}
