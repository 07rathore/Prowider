
import { getEligibleProviders } from "./allocation";

async function main() {
    for (const serviceId of [1, 2, 3]) {
        const providers = await getEligibleProviders(serviceId);

        console.log(`Service ${serviceId}:`);

        console.log(
            providers.map((provider: {
                code: string;
                quotaUsed: number;
                monthlyQuota: number;
            }) => ({
                code: provider.code,
                quotaUsed: provider.quotaUsed,
                monthlyQuota: provider.monthlyQuota,
            }))
        );
    }
}

main()
    .catch(console.error)
    .finally(async () => {
        await import("./db").then(({ prisma }) =>
            prisma.$disconnect()
        );
    });
