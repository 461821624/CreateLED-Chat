import { serverSupabaseClient, serverSupabaseUser } from "#supabase/server"

export default defineEventHandler(async (event) => {
  try {
    const supabase = await serverSupabaseClient(event)
    const user = await serverSupabaseUser(event)
    if (!user) {
      throw createError({
        statusCode: 401,
        statusMessage: "用户未登录或会话已过期",
      })
    }
    // 重命名
    const body = await readBody(event)
    const { id, label } = body
    const { data, error } = await supabase
      .from("conversations")
      .update({
        title: label,
      })
      .eq("id", id)
      .eq("owner", user.id)
    if (error) {
      console.error("重命名会话失败:", error)
      throw createError({
        statusCode: 500,
        statusMessage: "重命名会话失败",
      })
    }
    return {
      success: true,
      data,
    }
  } catch (error) {
    console.error("API 错误:", error)
    throw createError({
      statusCode: 500,
      statusMessage: "服务器内部错误",
    })
  }
})
