'use client';
import { buildTuitionFlowMsg, buildAuthZGrantMsg } from '@/lib/intento-service';
// Assuming you are using @cosmos-kit/react for the wallet
import { useChain } from '@cosmos-kit/react';

export default function TuitionDashboard() {
  const { address, getSigningStargateClient } = useChain('intento');

  const handleActivation = async () => {
    if (!address) return alert("Please connect wallet first");

    try {
      const client = await getSigningStargateClient();
      
      // 1. We create the messages
      const grantMsg = buildAuthZGrantMsg(address, "intento1...agent_address");
      const flowMsg = buildTuitionFlowMsg({
        studentAddress: address,
        institutionAddress: "cosmos1...salazar_address",
        amount: "500000000", // 500 USDC
        denom: "usdc"
      });

      // 2. We sign and broadcast both in one transaction
      const fee = { amount: [{ denom: 'uintento', amount: '5000' }], gas: '300000' };
      const result = await client.signAndBroadcast(address, [grantMsg, flowMsg], fee);
      
      console.log("Contribution Success:", result);
      alert("Tuition Flow Activated! Check your points.");
    } catch (error) {
      console.error("Error broadcasting:", error);
    }
  };

  return (
    // Your Midnight Aurora UI code here with onClick={handleActivation}
    <button onClick={handleActivation}>Deploy Flow</button>
  );
}