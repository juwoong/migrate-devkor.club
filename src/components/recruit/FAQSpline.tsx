import { motion } from 'motion/react'

const FAQSpline = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        touchAction: 'none',
        zIndex: -1,
        willChange: 'transform',
        transform: 'translateZ(0)'
      }}
    >
      <video id="FAQ-video" muted autoPlay playsInline style={{ width: '80%', height: '80%' }}>
        <source src="/assets/RecruitAnimation.webm" type="video/webm" />
      </video>
    </motion.div>
  )
}

export default FAQSpline
