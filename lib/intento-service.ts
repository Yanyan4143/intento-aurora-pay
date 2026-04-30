// src/lib/intento-service.ts

export const INTENTO_RPC = "https://rpc.testnet.intento.zone"; // Example Testnet RPC

export interface TuitionFlowConfig {
  studentAddress: string;
  institutionAddress: string;
  amount: string;
  denom: string;
}

/**
 * Constructs the message to register an account and submit a recurring payment flow.
 */
export const buildTuitionFlowMsg = (config: TuitionFlowConfig) => {
  return {
    typeUrl: "/intento.intent.v1beta1.MsgRegisterAccountAndSubmitFlow",
    value: {
      sender: config.studentAddress,
      flow: {
        trigger: { 
          typeUrl: "/intento.intent.v1beta1.TimeTrigger",
          value: {
            cron: "0 0 1 * *", 
          }
        },

        // This is the actual transaction the Agent will execute
        action: {
          typeUrl: "/cosmos.bank.v1beta1.MsgSend",
          value: {
            fromAddress: config.studentAddress,
            toAddress: config.institutionAddress,
            amount: [{ denom: config.denom, amount: config.amount }]
          }
        }
      }
    }
  };
};

/**
 * For recurring payments, the student MUST grant AuthZ permission
 * so the Intento Agent can move the funds without the student being online.
 */
export const buildAuthZGrantMsg = (studentAddress: string, agentAddress: string) => {
  return {
    typeUrl: "/cosmos.authz.v1beta1.MsgGrant",
    value: {
      granter: studentAddress,
      grantee: agentAddress,
      grant: {
        authorization: {
          typeUrl: "/cosmos.bank.v1beta1.SendAuthorization",
          value: { spendLimit: [{ denom: "usdc", amount: "1000000000" }] }
        },
        expiration: { seconds: Math.floor(Date.now() / 1000) + 31536000 } // 1 year
      }
    }
  };
};