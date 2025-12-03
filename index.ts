import { serve } from "bun";
import si from "systeminformation";

const createResponse = (
    statusCode: number,
    statusMessage: string,
    message: string,
    data: any = null
) => {
    return Response.json(
        {
            statusCode,
            statusMessage,
            message,
            data,
        },
        { status: statusCode }
    );
};

const server = serve({
    port: 5034,
    async fetch(req) {
        const url = new URL(req.url);

        if (url.pathname === "/health") {
            return createResponse(200, "OK", "Server is healthy", null);
        }

        if (url.pathname === "/monitor") {
            try {
                const [cpu, mem, fs, diskIO, net] = await Promise.all([
                    si.currentLoad(),
                    si.mem(),
                    si.fsSize(),
                    si.disksIO(),
                    si.networkStats(),
                ]);

                return createResponse(
                    200,
                    "OK",
                    "System metrics retrieved successfully",
                    {
                        cpu,
                        memory: mem,
                        storage: fs,
                        diskIO,
                        network: net,
                    }
                );
            } catch (error) {
                console.error("Monitor Error:", error);
                return createResponse(
                    500,
                    "Internal Server Error",
                    "Failed to retrieve system metrics",
                    null
                );
            }
        }

        return createResponse(404, "Not Found", "Route not found", null);
    },
});

console.log(`Listening on http://localhost:${server.port}`);
