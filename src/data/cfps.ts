export type CfpCategory = "Conference" | "Workshop" | "Journal";

export type CfpDeadline = {
  /** Venue short name with 2-digit year, e.g. "SC'27" */
  venue: string;
  /** Full official venue / special-issue name */
  fullName: string;
  /** Deadline type, e.g. "abstract", "full paper" */
  type: string;
  /** Deadline date, YYYY-MM-DD */
  date: string;
  /** Timezone stated on the CFP, e.g. "AoE" */
  timezone: string;
  category: CfpCategory;
  url: string;
};

// Only officially posted deadlines. Keep sorted by date.
const cfps: CfpDeadline[] = [
  { venue: "ICS'27", fullName: "ACM International Conference on Supercomputing (ICS) 2027", type: "abstract", date: "2026-12-01", timezone: "AoE", category: "Conference", url: "https://klab-ai3.github.io/ics2027/calls-cfp.html" },
  { venue: "CCGrid'27", fullName: "27th IEEE International Symposium on Cluster, Cloud and Internet Computing (CCGrid 2027)", type: "abstract (extended)", date: "2026-12-01", timezone: "AoE", category: "Conference", url: "https://hpcclab.org/?page_id=1886" },
  { venue: "ICS'27", fullName: "ACM International Conference on Supercomputing (ICS) 2027", type: "full paper", date: "2026-12-07", timezone: "AoE", category: "Conference", url: "https://klab-ai3.github.io/ics2027/calls-cfp.html" },
  { venue: "CCGrid'27", fullName: "27th IEEE International Symposium on Cluster, Cloud and Internet Computing (CCGrid 2027)", type: "full paper (extended)", date: "2026-12-08", timezone: "AoE", category: "Conference", url: "https://hpcclab.org/?page_id=1886" },
  { venue: "ISC'27", fullName: "ISC High Performance 2027", type: "abstract", date: "2026-12-14", timezone: "not stated", category: "Conference", url: "https://isc-hpc.com/submissions/research-paper/" },
  { venue: "ISC'27", fullName: "ISC High Performance 2027", type: "full paper", date: "2026-12-21", timezone: "not stated", category: "Conference", url: "https://isc-hpc.com/submissions/research-paper/" },
  { venue: "VLDB'27", fullName: "PVLDB Vol. 20 (VLDB 2027)", type: "abstract, Jan round", date: "2026-12-25", timezone: "5 PM PT", category: "Conference", url: "https://vldb.org/2027/important-dates.html" },
  { venue: "J. Supercomputing", fullName: "The Journal of Supercomputing, special issue: MPS II", type: "special issue paper", date: "2026-12-31", timezone: "not stated", category: "Journal", url: "https://link.springer.com/journal/11227/collections" },
  { venue: "VLDB'27", fullName: "PVLDB Vol. 20 (VLDB 2027)", type: "full paper, Jan round", date: "2027-01-01", timezone: "5 PM PT", category: "Conference", url: "https://vldb.org/2027/important-dates.html" },
  { venue: "HPDC'27", fullName: "ACM International Symposium on High-Performance Parallel and Distributed Computing (HPDC) 2027", type: "abstract registration", date: "2027-01-11", timezone: "AoE", category: "Conference", url: "https://hpdc.sci.utah.edu/2027/calls-cfp.html" },
  { venue: "HPDC'27", fullName: "ACM International Symposium on High-Performance Parallel and Distributed Computing (HPDC) 2027", type: "full paper", date: "2027-01-18", timezone: "AoE", category: "Conference", url: "https://hpdc.sci.utah.edu/2027/calls-cfp.html" },
  { venue: "ESSA'27", fullName: "8th International Workshop on Extreme-Scale Storage and Analysis (ESSA 2027), at IEEE IPDPS 2027", type: "paper", date: "2027-01-21", timezone: "AoE", category: "Workshop", url: "https://sites.google.com/view/essa-2027/cfp" },
  { venue: "VLDB'27", fullName: "PVLDB Vol. 20 (VLDB 2027)", type: "abstract, Feb round", date: "2027-01-25", timezone: "5 PM PT", category: "Conference", url: "https://vldb.org/2027/important-dates.html" },
  { venue: "JPDC", fullName: "Journal of Parallel and Distributed Computing, special issue: Federated & Distributed AI, Edge-Cloud", type: "special issue paper", date: "2027-01-30", timezone: "not stated", category: "Journal", url: "https://www.sciencedirect.com/journal/journal-of-parallel-and-distributed-computing/about/call-for-papers" },
  { venue: "J. Supercomputing", fullName: "The Journal of Supercomputing, special issue: Heterogeneous HPC Devices", type: "special issue paper", date: "2027-01-31", timezone: "not stated", category: "Journal", url: "https://link.springer.com/journal/11227/collections" },
  { venue: "VLDB'27", fullName: "PVLDB Vol. 20 (VLDB 2027)", type: "full paper, Feb round", date: "2027-02-01", timezone: "5 PM PT", category: "Conference", url: "https://vldb.org/2027/important-dates.html" },
  { venue: "VLDB'27", fullName: "PVLDB Vol. 20 (VLDB 2027)", type: "abstract, Mar round", date: "2027-02-25", timezone: "5 PM PT", category: "Conference", url: "https://vldb.org/2027/important-dates.html" },
  { venue: "VLDB'27", fullName: "PVLDB Vol. 20 (VLDB 2027)", type: "full paper, Mar round", date: "2027-03-01", timezone: "5 PM PT", category: "Conference", url: "https://vldb.org/2027/important-dates.html" },
  { venue: "SSDBM'27", fullName: "International Conference on Scalable Scientific Data Management (SSDBM 2027)", type: "abstract", date: "2027-03-01", timezone: "AoE", category: "Conference", url: "https://ssdbm.org/2027/callpaper.html" },
  { venue: "SSDBM'27", fullName: "International Conference on Scalable Scientific Data Management (SSDBM 2027)", type: "full paper", date: "2027-03-08", timezone: "AoE", category: "Conference", url: "https://ssdbm.org/2027/callpaper.html" },
  { venue: "J. Supercomputing", fullName: "The Journal of Supercomputing, special issue: PDSEC 2026 extended papers", type: "special issue paper", date: "2027-03-15", timezone: "not stated", category: "Journal", url: "https://link.springer.com/journal/11227/collections" },
  { venue: "SC'27", fullName: "SC'27: The International Conference for High Performance Computing, Networking, Storage and Analysis", type: "technical paper abstract", date: "2027-03-25", timezone: "AoE", category: "Conference", url: "https://sc27.supercomputing.org/all-dates-deadlines/" },
  { venue: "SC'27", fullName: "SC'27: The International Conference for High Performance Computing, Networking, Storage and Analysis", type: "full paper", date: "2027-04-01", timezone: "AoE", category: "Conference", url: "https://sc27.supercomputing.org/all-dates-deadlines/" },
  { venue: "SC'27", fullName: "SC'27: The International Conference for High Performance Computing, Networking, Storage and Analysis", type: "Artifact Description appendix", date: "2027-04-28", timezone: "AoE", category: "Conference", url: "https://sc27.supercomputing.org/all-dates-deadlines/" },
];

export default cfps;
