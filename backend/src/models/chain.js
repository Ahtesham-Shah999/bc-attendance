class Chain {
  constructor(ownerType, ownerId, blocks = []) {
    this.ownerType = ownerType; // 'department'|'class'|'student'
    this.ownerId = ownerId;
    this.blocks = blocks;      // array of block objects
  }

  latestBlock() {
    if (!this.blocks || !this.blocks.length) return null;
    return this.blocks[this.blocks.length - 1];
  }

  latestHash() {
    const lb = this.latestBlock();
    return lb ? lb.hash : null;
  }
}

module.exports = Chain;
