"""Order only document dependencies supported by verified sources."""

import networkx as nx


def preparation_order(documents: list[str], edges: list[dict]) -> list[str]:
    graph = nx.DiGraph()
    graph.add_nodes_from(documents)
    for edge in edges:
        if edge["verification_status"] == "VERIFIED" and edge.get("source_document_id"):
            graph.add_edge(edge["prerequisite"], edge["target"])
    if not nx.is_directed_acyclic_graph(graph):
        raise ValueError("Verified document prerequisites contain a cycle")
    # Preserve the publisher's order for items without dependencies.
    order = {doc: index for index, doc in enumerate(documents)}
    return list(nx.lexicographical_topological_sort(graph, key=order.get))
