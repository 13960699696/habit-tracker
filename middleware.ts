import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { supabase } from './lib/supabaseClient';

export async function middleware(request: NextRequest) {
  // 只保护 /api/posts 路径
  if (request.nextUrl.pathname.startsWith('/api/posts')) {
    const authHeader = request.headers.get('authorization');
    let token = null;

    // 提取token, 支持 Bearer Token
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.replace('Bearer ', '');
    } else if (request.cookies.get('sb-access-token')) {
      token = request.cookies.get('sb-access-token')?.value;
    }

    if (!token) {
      return new NextResponse(
        JSON.stringify({ error: '未认证，缺少token' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 验证token
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      return new NextResponse(
        JSON.stringify({ error: '未授权，token无效或已过期' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }
    // 通过认证，继续处理请求
    return NextResponse.next();
  }
  // 非 /api/posts 的请求，不做处理
  return NextResponse.next();
}