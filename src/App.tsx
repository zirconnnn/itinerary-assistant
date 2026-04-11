function App() {
  return (
    <div className="flex h-screen w-full">
      <aside className="w-[360px] shrink-0 bg-[#F9FAFB]">
        <div className="p-6">
          <h1 className="text-xl font-semibold text-gray-900">旅游攻略路线图</h1>
          <p className="mt-2 text-sm text-gray-500">在左侧粘贴攻略，AI 将提取地点并生成地图路线</p>
        </div>
      </aside>
      <main className="flex-1 bg-white">
        <div className="flex h-full items-center justify-center">
          <p className="text-gray-400">右侧内容区域</p>
        </div>
      </main>
    </div>
  )
}

export default App
