---
name: aws-cloud
description: >
  AWS service usage — IAM, S3, Lambda, ECS/Fargate, RDS/Aurora, VPC, CloudWatch,
  cost guardrails. Trigger: boto3, aws-sdk-js, IaC (CDK/Terraform), CloudFormation,
  IAM policy review, S3 lifecycle/signed URL, Lambda cold start, Fargate task
  definition, RDS IAM auth, VPC endpoint, cost anomaly, Savings Plan.
origin: custom
workloads: [cloud]
---

# AWS Cloud Patterns

The defaults for AWS work in this harness. Bills, commitments and Savings Plan purchases belong to `aws-finops`; model calls to `aws-bedrock`.

## Services that moved

Checked against AWS and HashiCorp docs on 2026-12-25. Older answers still recommend the left column.

| Not for new work | Use |
|---|---|
| App Runner — closed to new customers | ECS Express Mode |
| Performance Insights | CloudWatch Database Insights |
| X-Ray SDK and daemon — security fixes only | OpenTelemetry, sending traces to X-Ray |
| Terraform `dynamodb_table` state locking — deprecated | S3 backend with `use_lockfile = true` |
| Aurora Serverless v1 | Aurora serverless (v2), which can pause at 0 ACU |

When a service, limit or price decides the design, look it up — do not answer from memory.

## Compute

| Need | Pick |
|---|---|
| Event-driven or spiky, under 15 minutes | Lambda |
| One HTTP container, least setup | ECS Express Mode |
| A handful of services, no Kubernetes on the team | ECS on Fargate (ARM64; Spot for stateless) |
| GPU, high density | ECS on EC2 |
| Kubernetes ecosystem is a requirement | EKS |

## IAM

- Roles, not access keys. Humans through IAM Identity Center, CI through OIDC, workloads through their own role.
- Never a wildcard in both `Action` and `Resource`. Scope to the bucket prefix, table or key that is used.
- Run IAM Access Analyzer on policy changes before merging.

## Defaults worth stating

- **S3**: account-level Block Public Access; public content goes through CloudFront with OAC. Every growing bucket gets a lifecycle rule, including one that aborts incomplete multipart uploads. Replication is not a backup — bad writes replicate too.
- **RDS**: Multi-AZ in production; a read replica is not failover. IAM auth tokens last 15 minutes, so fetch one per new connection. Lambda connects through RDS Proxy.
- **Network**: workloads in private subnets, three AZs in production. S3 and DynamoDB gateway endpoints are free; without them that traffic pays NAT charges.
- **Lambda**: create clients outside the handler, set reserved concurrency so one function can't starve the rest, add a DLQ or failure destination for async invocations.
- **Logs**: CloudWatch keeps logs forever by default — set retention when you create the group.

## Cost guardrails — on day one

- AWS Budgets alerts at 50/80/100% of the monthly target, and Cost Anomaly Detection (free).
- Tag everything with `Environment`, `Service`, `Owner`.
- NAT data processing, log ingestion, idle load balancers and unattached volumes are the usual surprises. Check them before looking at anything clever.
- Before buying any commitment, stop and use `aws-finops`.

## IaC

- **CDK** when the team writes TypeScript or Python and stays on AWS; **Terraform** for several providers or when readable plan diffs matter.
- State in a versioned S3 bucket with `use_lockfile = true`.
- Plan on the pull request. Apply only from CI with OIDC, never from a laptop.
- `prevent_destroy` or `removalPolicy: RETAIN` on databases, buckets and KMS keys.
