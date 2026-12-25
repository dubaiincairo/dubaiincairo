// Who can open which client files.
//
// Only a SHA-256 fingerprint of each code is kept here. The codes are random and
// 24 characters long, so the fingerprint can't be turned back into the code.
//
// To add one:     npm run portal-code -- "Client name" /proposals/client
//                 It prints the code (send it to the client) and the line to add.
// To withdraw one: delete its line and deploy.

export type PortalCode = {
  label: string;
  sha256: string;
  /** Path prefixes this code opens. */
  paths: string[];
  /** Last day the code works, as YYYY-MM-DD. Leave out for no end date. */
  expires?: string;
};

export const PORTAL_CODES: PortalCode[] = [
  { label: "Team: every client file", sha256: "e6d40fb92847d99a7a64eb9be3094bee061568144f63785912b28a9355248d60", paths: ["/portal","/proposals"] },
  { label: "WD Group portal", sha256: "114b69cba15725829a8b866de6276000d205d4f19a7330aa99c9d96755330788", paths: ["/portal/wdgroup"] },
  { label: "MDI proposal", sha256: "655dea336815d0ca4a13372664e8b4cd499264259055786370cffae22e20301a", paths: ["/proposals/mdi"] },
  { label: "Swiss Blue proposal", sha256: "b5a6ff4befdf7283951149eebbe244ee64b2c8a7a052e7c322f7a2bb9372ccb1", paths: ["/proposals/swissblue"] },
  { label: "Yerkab proposal", sha256: "87e06149ddb25cb9963edf10f7958fb7b91f768bde6b4b7cf5707514198aabd7", paths: ["/proposals/yerkab"] },
];
