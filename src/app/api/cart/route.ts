import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json({ error: 'sessionId is required' }, { status: 400 });
    }

    const items = await db.cartItem.findMany({
      where: { sessionId },
      include: {
        product: {
          include: {
            images: { orderBy: { order: 'asc' } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(items);
  } catch (error) {
    console.error('Error fetching cart:', error);
    return NextResponse.json({ error: 'Failed to fetch cart' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId, productId, color, size, quantity = 1 } = body;

    if (!sessionId || !productId || !color || !size) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check if item already exists in cart
    const existing = await db.cartItem.findFirst({
      where: { sessionId, productId, color, size },
    });

    if (existing) {
      const updated = await db.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity },
        include: { product: { include: { images: true } } },
      });
      return NextResponse.json(updated);
    }

    const item = await db.cartItem.create({
      data: { sessionId, productId, color, size, quantity },
      include: { product: { include: { images: true } } },
    });

    return NextResponse.json(item);
  } catch (error) {
    console.error('Error adding to cart:', error);
    return NextResponse.json({ error: 'Failed to add to cart' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, quantity } = body;

    if (!id || quantity === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (quantity <= 0) {
      await db.cartItem.delete({ where: { id } });
      return NextResponse.json({ deleted: true });
    }

    const updated = await db.cartItem.update({
      where: { id },
      data: { quantity },
      include: { product: { include: { images: true } } },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating cart item:', error);
    return NextResponse.json({ error: 'Failed to update cart item' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const sessionId = searchParams.get('sessionId');

    if (id) {
      await db.cartItem.delete({ where: { id } });
      return NextResponse.json({ deleted: true });
    }

    if (sessionId) {
      await db.cartItem.deleteMany({ where: { sessionId } });
      return NextResponse.json({ cleared: true });
    }

    return NextResponse.json({ error: 'Missing id or sessionId' }, { status: 400 });
  } catch (error) {
    console.error('Error deleting cart item:', error);
    return NextResponse.json({ error: 'Failed to delete cart item' }, { status: 500 });
  }
}
