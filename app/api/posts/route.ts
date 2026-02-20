import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

export async function GET(request: Request) {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { title, content } = body;

  if (!title || typeof title !== "string" || title.trim() === "") {
    return NextResponse.json(
      { error: "title字段为必填项，且不能为空" },
      { status: 400 }
    );
  }
  try {
    const { title, content } = await request.json();

    if (!title || !content) {
      return NextResponse.json(
        { error: "title和content是必填项" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("posts")
      .insert([{ title, content }])
      .select()
      .single();

    if (error) {
      // 详细错误处理: 唯一性冲突返回409, 其他数据库错误返回500
      // Supabase的唯一性约束错误通常包含"duplicate key value"或"already exists"
      if (
        error.code === "23505" || // PostgreSQL 唯一性违规
        (typeof error.message === "string" && (
          error.message.includes("duplicate key value") ||
          error.message.includes("already exists") ||
          error.message.includes("重复键值") // 中文环境下的错误信息
        ))
      ) {
        return NextResponse.json({ error: "唯一性约束冲突，记录已存在。" }, { status: 409 });
      }

      // 其他数据库错误
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: "请求体格式无效，必须为JSON" },
      { status: 400 }
    );
  }
}
export async function PATCH(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: "缺少id参数" }, { status: 400 });
    }

    const { title, content } = await request.json();
    if (!title || !content) {
      return NextResponse.json(
        { error: "title和content是必填项" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("posts")
      .update({ title, content })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: "请求体格式无效，必须为JSON" },
      { status: 400 }
    );
  }

}
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: "缺少id参数" }, { status: 400 });
    }

    const { error } = await supabase
      .from("posts")
      .delete()
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return new Response(null, { status: 204 });
  } catch (err: any) {
    return NextResponse.json(
      { error: "请求体格式无效" },
      { status: 400 }
    );
  }
}