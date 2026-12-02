import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import ProjectCard from "../ProjectCard/ProjectCard";

export default function ProjectsInfiniteRow({ projects = [], speed = 0.5, reverse = false, showHeader = false }) {
  const trackRef = useRef(null);
  const posRef = useRef(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    // Espera o layout estar pronto
    const startLoop = () => {
      const halfWidth = track.scrollWidth / 2;

      const tick = () => {
        posRef.current += reverse ? -speed : speed;

        // Reset seamless: quando andou metade (= 1 grupo completo)
        if (!reverse && posRef.current >= halfWidth) {
          posRef.current -= halfWidth;
        }
        if (reverse && posRef.current <= -halfWidth) {
          posRef.current += halfWidth;
        }

        track.style.transform = `translateX(${-posRef.current}px)`;
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    // Pequeno delay para garantir que o DOM está renderizado
    const timeout = setTimeout(startLoop, 50);

    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(rafRef.current);
    };
  }, [speed, reverse, projects]);

  // Pausa ao hover
  const pause = () => cancelAnimationFrame(rafRef.current);
  const resume = () => {
    const track = trackRef.current;
    if (!track) return;
    const halfWidth = track.scrollWidth / 2;

    const tick = () => {
      posRef.current += reverse ? -speed : speed;
      if (!reverse && posRef.current >= halfWidth) posRef.current -= halfWidth;
      if (reverse && posRef.current <= -halfWidth) posRef.current += halfWidth;
      track.style.transform = `translateX(${-posRef.current}px)`;
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const loopItems = [...projects, ...projects];

  return (
    <section className={`projects-section ${!showHeader ? "projects-section--row-only" : ""}`}>
      {showHeader && (
        <>
          <motion.div
            className="projects-section__label"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            projects
          </motion.div>

          <motion.h2
            className="projects-section__heading"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Things I've built.
          </motion.h2>
        </>
      )}

      <div
        className="infinite-row"
        onMouseEnter={pause}
        onMouseLeave={resume}
      >
        <div className="infinite-row__track" ref={trackRef}>
          {loopItems.map((project, i) => (
            <div className="infinite-row__item" key={`${project.title}-${i}`}>
              <ProjectCard {...project} />
            </div>
          ))}
        </div>

        <div className="infinite-row__fade infinite-row__fade--left" />
        <div className="infinite-row__fade infinite-row__fade--right" />
      </div>
    </section>
  );
}