export default function Login() {
  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-xl font-semibold">Login</h2>
      <input placeholder="Mobile / Email" className="border p-2 w-full mt-2" />
      <input placeholder="Password" type="password" className="border p-2 w-full mt-2" />
      <button className="bg-black text-white px-4 py-2 mt-4">Login</button>
    </div>
  );
}