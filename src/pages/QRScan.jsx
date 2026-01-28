export default function QRScan() {
    const fakeMembership = true; // later backend se aayega
    const fare = 200;
    const discount = fakeMembership ? fare * 0.5 : 0;
    const finalFare = fare - discount;


    return (
        <div className="p-6 max-w-md mx-auto">
            <h2 className="text-xl font-bold mb-4">Scan Membership Card</h2>
            <div className="border rounded-xl p-4 text-center mb-4">
                <p className="text-gray-500">[ QR Scanner Placeholder ]</p>
            </div>


            {fakeMembership && (
                <div className="bg-green-100 p-4 rounded">
                    <p className="font-semibold">Membership Verified ✅</p>
                    <p>Fare: ₹{fare}</p>
                    <p>Discount: ₹{discount}</p>
                    <p className="font-bold">Final Fare: ₹{finalFare}</p>
                </div>
            )}
        </div>
    );
}