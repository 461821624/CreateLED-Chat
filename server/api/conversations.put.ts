import { serverSupabaseClient } from "#supabase/server"

export default defineEventHandler(async (event) => {
  try {
    const supabase = await serverSupabaseClient(event)
    // 重命名
    const body = await readBody(event)
    const { id, label } = body
    const { data, error } = await supabase
      .from("conversations")
      .update({
        title: label,
      })
      .eq("id", id)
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
