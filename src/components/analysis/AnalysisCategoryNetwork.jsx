import { useState } from 'react'
import styles from './AnalysisCategoryNetwork.module.css'

export default function AnalysisCategoryNetwork({ data }) {
  const [hoverNode, setHoverNode] = useState(null)
  const [hoverLink, setHoverLink] = useState(null)
  const [activeNode, setActiveNode] = useState(null)
  const [tooltip, setTooltip] = useState({
    show: false,
    name: '',
    value: 0,
    x: 0,
    y: 0
  })

  const tooltipStyle = {
    left: `${tooltip.x}px`,
    top: `${tooltip.y}px`
  }

  const getNodeById = (id) => {
    return data.nodes.find((n) => n.id === id)
  }

  const getNodeRadius = (value) => {
    return Math.max(15, Math.min(30, value / 2))
  }

  const getNodeColor = (node, highlighted) => {
    if (highlighted) return 'rgba(217, 185, 110, 0.9)'
    const value = node.value || 0
    if (value > 25) return 'rgba(217, 185, 110, 0.6)'
    if (value > 15) return 'rgba(217, 185, 110, 0.4)'
    return 'rgba(217, 185, 110, 0.2)'
  }

  const truncateLabel = (name) => {
    if (name.length <= 4) return name
    return name.slice(0, 4) + '...'
  }

  const isNodeConnected = (nodeA, nodeB) => {
    return data.links.some(
      (link) =>
        (link.source === nodeA.id && link.target === nodeB.id) ||
        (link.source === nodeB.id && link.target === nodeA.id)
    )
  }

  const isNodeHighlighted = (node) => {
    if (!hoverNode) return false
    if (hoverNode.id === node.id) return true
    return isNodeConnected(hoverNode, node)
  }

  const isLinkHighlighted = (link) => {
    if (!hoverNode) return false
    return link.source === hoverNode.id || link.target === hoverNode.id
  }

  const getRelatedNodes = (node) => {
    const relatedIds = new Set()
    data.links.forEach((link) => {
      if (link.source === node.id) relatedIds.add(link.target)
      if (link.target === node.id) relatedIds.add(link.source)
    })
    return Array.from(relatedIds)
      .map((id) => getNodeById(id))
      .filter(Boolean)
  }

  const handleNodeHover = (node) => {
    setHoverNode(node)
    setTooltip({
      show: true,
      name: node.name,
      value: node.value,
      x: node.x,
      y: node.y - 60
    })
  }

  const handleNodeLeave = () => {
    setHoverNode(null)
    setTooltip((prev) => ({ ...prev, show: false }))
  }

  const handleNodeClick = (node) => {
    setActiveNode((prev) => (prev?.id === node.id ? null : node))
  }

  return (
    <div className={[styles.chartCard, 'network-card'].join(' ')}>
      <div className={styles.chartCardHeader}>
        <h3 className={styles.chartCardTitle}>政策主题关联</h3>
        <p className={styles.chartCardDesc}>展示政策主题之间的关联关系</p>
      </div>
      <div className={styles.chartContent}>
        <svg viewBox="0 0 500 420" className={styles.networkSvg}>
          <g className="links">
            {data.links.map((link, index) => (
              <line
                key={'link' + index}
                x1={getNodeById(link.source)?.x || 0}
                y1={getNodeById(link.source)?.y || 0}
                x2={getNodeById(link.target)?.x || 0}
                y2={getNodeById(link.target)?.y || 0}
                stroke={
                  isLinkHighlighted(link) ? 'rgba(217, 185, 110, 0.8)' : 'rgba(217, 185, 110, 0.15)'
                }
                strokeWidth={isLinkHighlighted(link) ? 2 : 1}
                className={[styles.linkLine, isLinkHighlighted(link) && styles.linkHighlight]
                  .filter(Boolean)
                  .join(' ')}
                onMouseEnter={() => setHoverLink(link)}
                onMouseLeave={() => setHoverLink(null)}
              />
            ))}
          </g>
          <g className="nodes">
            {data.nodes.map((node) => (
              <g
                key={node.id}
                className={styles.nodeGroup}
                onMouseEnter={() => handleNodeHover(node)}
                onMouseLeave={handleNodeLeave}
                onClick={() => handleNodeClick(node)}
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={getNodeRadius(node.value)}
                  fill={getNodeColor(node, isNodeHighlighted(node))}
                  className={[
                    styles.nodeCircle,
                    isNodeHighlighted(node) && styles.nodeHover,
                    activeNode?.id === node.id && styles.nodeActive
                  ]
                    .filter(Boolean)
                    .join(' ')}
                />
                <text
                  x={node.x}
                  y={node.y + getNodeRadius(node.value) + 12}
                  textAnchor="middle"
                  fill={isNodeHighlighted(node) ? 'var(--color-primary)' : 'var(--color-text-muted)'}
                  fontSize="11"
                  className={[styles.nodeLabel, isNodeHighlighted(node) && styles.labelHighlight]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {truncateLabel(node.name)}
                </text>
              </g>
            ))}
          </g>
        </svg>

        {tooltip.show && (
          <div className={styles.networkTooltip} style={tooltipStyle}>
            <div className={styles.tooltipName}>{tooltip.name}</div>
            <div className={styles.tooltipValue}>关联文献: {tooltip.value}</div>
            <div className={styles.tooltipHint}>点击查看详情</div>
          </div>
        )}

        {activeNode && (
          <div className={styles.nodeDetailPanel}>
            <div className={styles.detailHeader}>
              <span className={styles.detailName}>{activeNode.name}</span>
              <button className={styles.detailClose} onClick={() => setActiveNode(null)}>
                ×
              </button>
            </div>
            <div className={styles.detailContent}>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>关联文献数量</span>
                <span className={styles.detailValue}>{activeNode.value}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>关联主题</span>
                <div className={styles.relatedNodes}>
                  {getRelatedNodes(activeNode).map((rel) => (
                    <span key={rel.id} className={styles.relatedTag}>
                      {rel.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
