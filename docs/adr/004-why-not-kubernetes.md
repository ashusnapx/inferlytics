# 4. Avoiding Kubernetes at Early Stage

## Status: Accepted

## Context
Inferlytics must be easily deployable in different environments. To ensure developers can run the entire platform locally in seconds, and that production deployments remain highly cost-efficient, reproducible, and easy to maintain by a small platform team, we need to choose our orchestration engine wisely.

## Decision
We chose **Docker Compose** for local orchestration and **AWS ECS/Fargate** (or GCP Cloud Run) for production, explicitly **avoiding Kubernetes (EKS/GKE)** at this stage.

## Consequences

### Positive Outcomes
* **Zero Operational Complexity**: We avoid the massive overhead of managing K8s control planes, ingress controllers (like NGINX or Traefik), node pools, certificates (cert-manager), and custom CRDs.
* **Instant Local Booting**: Developers only need to run `make docker-up` or `docker compose up` to start all five containers, with hot-reloading active.
* **Low Host Cost**: Docker Compose and serverless container services do not require dedicated master nodes, reducing cloud spend dramatically for early stages.
* **Faster Time to Market**: Developers write standard Dockerfiles and focus on building product value, rather than writing thousands of lines of verbose Kubernetes YAML manifests (deployments, services, HPA, PVs, PVCs, etc.).

### Negative Outcomes
* **No Native K8s API**: If our hosting infrastructure has strict policies requiring everything to be deployed as Helm charts or K8s resources, custom adapters must be drafted.
* **Limited Advanced Ingress/Service Mesh**: We cannot easily use service meshes (like Istio or Linkerd) for complex canary deployments or traffic splitting out-of-the-box.

## Alternatives Considered

### Kubernetes (EKS / GKE)
* *Why Rejected*: Kubernetes is built for large, enterprise-scale engineering departments with dedicated platform/infrastructure engineering teams. Adopting K8s prematurely would slow down development speed, distract developers with YAML syntax debugging, and increase server costs significantly without providing immediate product-level advantages.
