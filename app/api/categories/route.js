import { NextResponse } from 'next/server';
import { getProducts } from '@/lib/products';

export const dynamic = 'force-dynamic';

export function GET() {
  const categories = [...new Set(getProducts().map((p) => p.category))];
  return NextResponse.json(categories);
}
