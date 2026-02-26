export class BSTNode {
  constructor(value, x = 0, y = 0) {
    this.value = value;
    this.left = null;
    this.right = null;
    this.x = x;
    this.y = y;
    this.id = Math.random().toString(36).substr(2, 9);
  }
}

export const insertNode = (root, value) => {
  if (!root) return new BSTNode(value);

  if (value < root.value) {
    if (!root.left) {
      root.left = new BSTNode(value);
    } else {
      insertNode(root.left, value);
    }
  } else if (value > root.value) {
    if (!root.right) {
      root.right = new BSTNode(value);
    } else {
      insertNode(root.right, value);
    }
  }
  return root;
};

/**
 * Calculates the coordinates for each node in the tree.
 * @param {BSTNode} node - The current node
 * @param {number} x - Current X coordinate
 * @param {number} y - Current Y coordinate
 * @param {number} offset - Horizontal offset for children
 */
export const calculateLayout = (node, x, y, offset) => {
  if (!node) return;

  node.x = x;
  node.y = y;

  const verticalSpacing = 80;

  if (node.left) {
    calculateLayout(node.left, x - offset, y + verticalSpacing, offset / 1.8);
  }
  if (node.right) {
    calculateLayout(node.right, x + offset, y + verticalSpacing, offset / 1.8);
  }
};

export const getNodesAndEdges = (root) => {
  const nodes = [];
  const edges = [];

  const traverse = (node) => {
    if (!node) return;
    nodes.push({ id: node.id, value: node.value, x: node.x, y: node.y });

    if (node.left) {
      edges.push({
        id: `${node.id}-${node.left.id}`,
        from: { x: node.x, y: node.y },
        to: { x: node.left.x, y: node.left.y },
      });
      traverse(node.left);
    }
    if (node.right) {
      edges.push({
        id: `${node.id}-${node.right.id}`,
        from: { x: node.x, y: node.y },
        to: { x: node.right.x, y: node.right.y },
      });
      traverse(node.right);
    }
  };

  traverse(root);
  return { nodes, edges };
};
