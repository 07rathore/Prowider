
import {
  selectProvidersForAllocation,
  getAllocationRules,
} from "./allocation";

const testCases = [
  {
    name: "Service 1 - All providers available",
    serviceId: 1,
    eligible: ["P1", "P2", "P3", "P4"],
  },
  {
    name: "Service 1 - Mandatory P1 unavailable",
    serviceId: 1,
    eligible: ["P2", "P3", "P4"],
  },
  {
    name: "Service 1 - Only one rotation provider available",
    serviceId: 1,
    eligible: ["P1", "P2"],
  },
  {
    name: "Service 2 - All providers available",
    serviceId: 2,
    eligible: ["P5", "P6", "P7", "P8"],
  },
  {
    name: "Service 3 - All providers available",
    serviceId: 3,
    eligible: ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8"],
  },
];

for (const test of testCases) {
  const rules = getAllocationRules(test.serviceId);

  const result = selectProvidersForAllocation(
    rules.mandatoryProviders,
    rules.rotationProviders,
    test.eligible,
    0,
    rules.rotationCount
  );

  console.log(`\n${test.name}`);
  console.log(result);
}
