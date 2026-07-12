import { env } from "cloudflare:workers";
import { runDailyWorkflow, type WorkflowEnv } from "../../../lib/automation/workflow";
import { isScheduledWindow } from "../../../lib/scheduler/nyseCalendar";

export const dynamic = "force-dynamic";
async function execute(request: Request) {
  const secret=process.env.SCHEDULER_SECRET||process.env.CRON_SECRET; if(!secret||request.headers.get("authorization")!==`Bearer ${secret}`)return Response.json({error:"Unauthorized"},{status:401});
  const requested=(new URL(request.url).searchParams.get("trigger")||"server") as "github"|"vercel"|"server"|"manual";
  if(requested!=="manual"&&!isScheduledWindow())return Response.json({status:"skipped",reason:"Outside the 4:30 PM America/New_York trading-day window"});
  const result=await runDailyWorkflow(env as unknown as WorkflowEnv,requested);return Response.json(result,{status:result.status==="failed"?500:200});
}
export const POST=execute;
export const GET=execute;
