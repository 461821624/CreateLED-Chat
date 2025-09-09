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
    const query = getQuery(event)
    const { id } = query
    const { data, error } = await supabase
      .from("conversations")
      .delete()
      .eq("id", id as string)
      .eq("owner", user.id)
    // 并且删除关联的messages
    await supabase
      .from("messages")
      .delete()
      .eq("conversation_id", id as string)
    if (error) {
      console.error("删除会话失败:", error)
      throw createError({
        statusCode: 500,
        statusMessage: "删除会话失败",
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
