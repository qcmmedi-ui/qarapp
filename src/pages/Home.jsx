export default function Home() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">QAR – Quick Afidebit Rights</h1>
      <p className="mb-4">Choose your ride type</p>
      <div className="grid grid-cols-2 gap-4">
        {['Rickshaw', 'Auto', 'Toto', 'Bike', 'Car', 'Bus'].map(v => (
          <div key={v} className="border rounded-xl p-4 text-center shadow">
            <h3 className="font-semibold">{v}</h3>
            <button className="mt-2 bg-black text-white px-3 py-1 rounded">Book</button>
          </div>
        ))}
      </div>
    </div>
  );
}