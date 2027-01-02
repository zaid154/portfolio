import { asArray } from '../../utils/site'
import { Reveal, StaggerGroup, StaggerItem } from '../../components/common/ui'
import { isToolItem, renderTechVisual } from '../icons/TechIcons'
import { SectionHeader } from './shared'

export default function Skills({ site }) {
  const groups = site.skill || []
  const allItems = Array.from(new Set(groups.flatMap((g) => asArray(g.data.skills))))

  const coreSkills = allItems.filter((item) => !isToolItem(item))
  const toolItems = allItems.filter((item) => isToolItem(item))
  // Include VS Code in the Tools grid by default if omitted in CMS
  if (!toolItems.some((t) => t.toLowerCase().replace(/\s+/g, '').includes('vscode'))) toolItems.push('VS Code')

  return (
    <>
      <section id="skills" className="section">
        <div className="container">
          <Reveal>
            <SectionHeader
              badge="What do I know?"
              title="Skills"
              subtitle="Here are some of the technologies that are part of my current stack:"
            />
          </Reveal>

          <StaggerGroup className="skills-grid">
            {coreSkills.map((name) => (
              <StaggerItem key={name} className="skill-card glass">
                <div className="skill-icon">{renderTechVisual(name, 44)}</div>
                <p className="skill-name">{name}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {toolItems.length > 0 && (
        <section id="tools" className="section grid-bg">
          <div className="container">
            <Reveal>
              <SectionHeader
                badge="What I use?"
                title="Tools"
                subtitle="Tech stack known? Here are tools and cloud platforms I ship with:"
              />
            </Reveal>

            <StaggerGroup className="skills-grid">
              {toolItems.map((name) => (
                <StaggerItem key={name} className="skill-card glass">
                  <div className="skill-icon">{renderTechVisual(name, 44)}</div>
                  <p className="skill-name">{name}</p>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}
    </>
  )
}
