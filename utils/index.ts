// 时间分组辅助函数
const getTimeGroup = (timestamp: number): string => {
  const now = new Date()
  const date = new Date(timestamp)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
  const weekStart = new Date(
    today.getTime() - (today.getDay() || 7) * 24 * 60 * 60 * 1000
  )

  if (date >= today) {
    return "今天"
  } else if (date >= yesterday) {
    return "昨天"
  } else if (date >= weekStart) {
    return "本周"
  } else {
    // 更早的时间
    return "更早"
  }
}

export { getTimeGroup }
