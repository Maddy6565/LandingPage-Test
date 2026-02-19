/* =============================================
   MAIN SCRIPT — Premium Landing Page
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. PARTICLE CANVAS BACKGROUND
    // ==========================================

    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: null, y: null };
    let animFrameId;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 1.5 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.speedY = (Math.random() - 0.5) * 0.4;
            this.opacity = Math.random() * 0.5 + 0.1;
            // Random color between cyan and violet
            const hue = Math.random() > 0.5 ? 195 : 260;
            this.color = `hsla(${hue}, 100%, 65%, ${this.opacity})`;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Mouse interaction — gentle repulsion
            if (mouse.x !== null) {
                const dx = this.x - mouse.x;
                const dy = this.y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    const force = (120 - dist) / 120;
                    this.x += (dx / dist) * force * 0.8;
                    this.y += (dy / dist) * force * 0.8;
                }
            }

            // Wrap around edges
            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
            if (this.y < 0) this.y = canvas.height;
            if (this.y > canvas.height) this.y = 0;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        const count = Math.min(Math.floor((canvas.width * canvas.height) / 12000), 120);
        for (let i = 0; i < count; i++) {
            particles.push(new Particle());
        }
    }

    function drawConnections() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 150) {
                    const opacity = (1 - dist / 150) * 0.12;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(0, 200, 255, ${opacity})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
            p.update();
            p.draw();
        });

        drawConnections();
        animFrameId = requestAnimationFrame(animateParticles);
    }

    // Track mouse position
    document.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    document.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    initParticles();
    animateParticles();

    // Re-init on resize
    window.addEventListener('resize', () => {
        initParticles();
    });


    // ==========================================
    // 2. SCROLL REVEAL (Intersection Observer)
    // ==========================================

    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));


    // ==========================================
    // 3. TYPING EFFECT
    // ==========================================

    const typedTextEl = document.getElementById('typed-text');
    const roles = [
        'Cloud Security Architecture',
        'SOC Operations & Threat Hunting',
        'AWS Network Defense',
        'Infrastructure Hardening',
        'Security Automation'
    ];
    let roleIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let typeDelay = 80;

    function typeEffect() {
        const current = roles[roleIdx];

        if (isDeleting) {
            typedTextEl.textContent = current.substring(0, charIdx - 1);
            charIdx--;
            typeDelay = 35;
        } else {
            typedTextEl.textContent = current.substring(0, charIdx + 1);
            charIdx++;
            typeDelay = 80;
        }

        if (!isDeleting && charIdx === current.length) {
            isDeleting = true;
            typeDelay = 2200; // Pause before deleting
        } else if (isDeleting && charIdx === 0) {
            isDeleting = false;
            roleIdx = (roleIdx + 1) % roles.length;
            typeDelay = 400; // Pause before next word
        }

        setTimeout(typeEffect, typeDelay);
    }

    typeEffect();


    // ==========================================
    // 4. NAVBAR BEHAVIOR
    // ==========================================

    const navbar = document.getElementById('navbar');
    let lastScroll = 0;
    const scrollThreshold = 80;

    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;

        // Add scrolled class for glassmorphism
        if (currentScroll > 30) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Hide/show on scroll direction
        if (currentScroll > scrollThreshold) {
            if (currentScroll > lastScroll + 5) {
                navbar.classList.add('hidden');
            } else if (currentScroll < lastScroll - 5) {
                navbar.classList.remove('hidden');
            }
        } else {
            navbar.classList.remove('hidden');
        }

        lastScroll = currentScroll;

        // Active section highlighting
        updateActiveNav();
    });

    function updateActiveNav() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');
        let current = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }


    // ==========================================
    // 5. SMOOTH SCROLLING
    // ==========================================

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const target = document.querySelector(targetId);
            if (target) {
                const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 72;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;

                window.scrollTo({
                    top: top,
                    behavior: 'smooth'
                });

                // Close mobile menu if open
                closeMobileMenu();
            }
        });
    });


    // ==========================================
    // 6. MOBILE MENU
    // ==========================================

    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileOverlay = document.getElementById('mobile-overlay');

    function closeMobileMenu() {
        mobileMenuBtn.classList.remove('active');
        mobileOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = mobileOverlay.classList.contains('active');

            if (isOpen) {
                closeMobileMenu();
            } else {
                mobileMenuBtn.classList.add('active');
                mobileOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    }

    // Close on clicking mobile nav links
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', () => {
            closeMobileMenu();
        });
    });


    // ==========================================
    // 7. STATS COUNTER ANIMATION
    // ==========================================

    const statNumbers = document.querySelectorAll('.stat-number');

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = parseInt(entry.target.dataset.target);
                animateCounter(entry.target, target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach(el => counterObserver.observe(el));

    function animateCounter(el, target) {
        let current = 0;
        const duration = 2000;
        const increment = target / (duration / 16);

        function update() {
            current += increment;
            if (current >= target) {
                el.textContent = target;
                return;
            }
            el.textContent = Math.floor(current);
            requestAnimationFrame(update);
        }

        update();
    }


    // ==========================================
    // 8. PARALLAX ON HERO
    // ==========================================

    const heroSection = document.querySelector('.hero-section');

    window.addEventListener('scroll', () => {
        if (!heroSection) return;
        const scrolled = window.scrollY;
        const heroHeight = heroSection.offsetHeight;

        if (scrolled < heroHeight) {
            const translateY = scrolled * 0.3;
            const opacity = 1 - (scrolled / heroHeight) * 0.7;
            const heroInner = heroSection.querySelector('.hero-inner');

            if (heroInner) {
                heroInner.style.transform = `translateY(${translateY}px)`;
                heroInner.style.opacity = opacity;
            }
        }
    });


    // ==========================================
    // 9. CAPABILITY CARD MOUSE GLOW
    // ==========================================

    const capabilityCards = document.querySelectorAll('.capability-card');

    capabilityCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const glow = card.querySelector('.card-glow');
            if (glow) {
                glow.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(0, 200, 255, 0.06), transparent 70%)`;
                glow.style.opacity = '1';
            }
        });

        card.addEventListener('mouseleave', () => {
            const glow = card.querySelector('.card-glow');
            if (glow) {
                glow.style.opacity = '0';
            }
        });
    });

    // ==============================================
    // DETAIL MODAL SYSTEM
    // ==============================================

    const detailModal = document.getElementById('detail-modal');
    const modalBody = document.getElementById('modal-body');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalBackdrop = document.getElementById('modal-backdrop');

    // Modal content data for every clickable card
    const modalData = {
        // ---- CAPABILITIES ----
        'cap-cloud': {
            icon: 'cloud', color: 'cyan',
            title: 'Cloud Security',
            subtitle: 'AWS · Defense-in-Depth · Zero Trust',
            desc: 'I specialize in designing and hardening cloud environments with a defense-in-depth approach. From VPC network segmentation to IAM policy engineering, my goal is to build architectures that are secure by design, not just by audit.',
            highlights: [
                'VPC design with public/private subnet isolation and strict NACLs',
                'IAM policy authoring enforcing least-privilege across multi-account setups',
                'GuardDuty and CloudTrail integration for continuous threat monitoring',
                'WAF rule configuration and DDoS mitigation with AWS Shield',
                'Security Hub aggregation for centralized compliance posture'
            ],
            tags: ['AWS VPC', 'IAM', 'GuardDuty', 'CloudTrail', 'WAF', 'Shield', 'Security Hub', 'KMS']
        },
        'cap-secops': {
            icon: 'shield-check', color: 'violet',
            title: 'Security Operations',
            subtitle: 'SOC · SIEM · Incident Response',
            desc: 'I bring hands-on experience in SOC environments where speed and accuracy matter. From real-time alert triage to full incident response workflows, I focus on reducing mean time to detect and respond.',
            highlights: [
                'SIEM dashboard creation with custom detection rules and correlation logic',
                'Incident triage and escalation following standardized playbooks',
                'Threat hunting using log analysis across CloudWatch, syslog, and endpoint telemetry',
                'Post-incident documentation and root cause analysis',
                'Reduced alert escalation overhead by 30% through tuning and automation'
            ],
            tags: ['SIEM', 'Incident Response', 'Threat Detection', 'Log Analysis', 'Playbooks', 'Alert Triage']
        },
        'cap-infra': {
            icon: 'network', color: 'cyan',
            title: 'Infrastructure & Networking',
            subtitle: 'Network Architecture · Firewalls · Packet Analysis',
            desc: 'Strong networks are the backbone of strong security. I design multi-tier network architectures with rigorous segmentation, redundancy, and monitoring to ensure resilient and observable infrastructure.',
            highlights: [
                'Multi-tier VPC topologies with ALB, NAT Gateway, and VPC Peering',
                'Firewall and security group configuration with explicit allow/deny rules',
                'VPN and Transit Gateway setups for hybrid cloud connectivity',
                'Deep packet inspection and traffic analysis with Wireshark and tcpdump',
                'Network troubleshooting across complex routing table configurations'
            ],
            tags: ['VPC', 'Firewalls', 'VPN', 'Transit Gateway', 'Wireshark', 'Packet Analysis', 'Route Tables']
        },
        'cap-offensive': {
            icon: 'crosshair', color: 'pink',
            title: 'Offensive Security',
            subtitle: 'Penetration Testing · Red Team · Vulnerability Research',
            desc: 'I approach security from the attacker\'s perspective to identify what defenders miss. Hands-on penetration testing and red team exercises help me understand real-world attack chains and build stronger defenses.',
            highlights: [
                'Web application penetration testing following OWASP Top 10 methodology',
                'Network reconnaissance and enumeration using Nmap and custom scripts',
                'Exploitation and post-exploitation using Metasploit Framework',
                'API security testing and authentication bypass techniques',
                'Active Directory attack simulations including Kerberoasting and Pass-the-Hash'
            ],
            tags: ['Burp Suite', 'Metasploit', 'Nmap', 'OWASP ZAP', 'SQLMap', 'Kali Linux', 'CTF']
        },
        'cap-automation': {
            icon: 'terminal', color: 'violet',
            title: 'Automation & Tooling',
            subtitle: 'Python · Terraform · Infrastructure as Code',
            desc: 'Manual processes are the enemy of scalable security. I write tools and scripts that automate repetitive tasks, enforce security policies, and provision infrastructure consistently across environments.',
            highlights: [
                'Python scripts for automated log parsing and anomaly detection',
                'Terraform modules for repeatable, version-controlled infrastructure deployments',
                'Bash scripting for system hardening and configuration management',
                'Automated CloudWatch log ingestion pipelines reducing manual effort by 40%',
                'Custom security scanning scripts integrated into CI/CD workflows'
            ],
            tags: ['Python', 'Bash', 'Terraform', 'Boto3', 'Lambda', 'Infrastructure as Code', 'CI/CD']
        },

        // ---- PROJECTS ----
        'proj-chaos': {
            icon: 'zap', color: 'cyan',
            title: 'AWS Network Chaos Monkey',
            subtitle: 'Chaos Engineering · AWS · Resilience Testing',
            desc: 'Cloud networks often appear resilient until they\'re tested under real-world failure conditions. This tool programmatically simulates random network failures across AWS VPCs to expose hidden vulnerabilities before they become production incidents.',
            highlights: [
                'Randomly disrupts route tables, security groups, and subnet associations',
                'Targets multi-AZ architectures to find single points of failure',
                'Runs controlled chaos experiments with automatic rollback capabilities',
                'Generates detailed reports mapping discovered vulnerabilities to remediation steps',
                'Enabled proactive hardening that prevents cascading network failures'
            ],
            tags: ['Python', 'AWS Boto3', 'Lambda', 'VPC', 'Route Tables', 'Security Groups']
        },
        'proj-monitoring': {
            icon: 'activity', color: 'violet',
            title: 'Unified Cloud Monitoring Stack',
            subtitle: 'SIEM Integration · Telemetry · Real-Time Alerting',
            desc: 'Security visibility was fragmented across multiple AWS services. I designed and deployed a centralized SIEM integration that ingests, normalizes, and correlates multi-source telemetry into unified dashboards with automated alerting.',
            highlights: [
                'Integrated CloudWatch, GuardDuty, and VPC Flow Logs into a single pane of glass',
                'Built custom correlation rules for cross-service threat detection',
                'Achieved sub-minute alert latency for critical security events',
                'Automated alert routing and escalation based on severity classification',
                'Transformed reactive monitoring into continuous, proactive threat detection'
            ],
            tags: ['CloudWatch', 'GuardDuty', 'SIEM', 'VPC Flow Logs', 'JSON', 'Dashboards']
        },
        'proj-network': {
            icon: 'git-branch', color: 'cyan',
            title: 'Multi-Tier AWS Network Architecture',
            subtitle: 'VPC Design · Terraform · Zero-Trust Segmentation',
            desc: 'Designed a production-grade VPC topology that enforces strict network segmentation while maintaining seamless service communication across public and private layers, all provisioned as Infrastructure as Code.',
            highlights: [
                'Multi-tier VPC with public, private, and isolated subnets',
                'ALB for traffic distribution with health checks and auto-scaling',
                'NAT Gateway for secure outbound access from private subnets',
                'VPC Peering for cross-account communication with strict routing rules',
                'Entire infrastructure defined in Terraform for repeatable deployments'
            ],
            tags: ['VPC', 'Terraform', 'ALB', 'NAT Gateway', 'VPC Peering', 'Subnets', 'NACLs']
        },
        'proj-redteam': {
            icon: 'target', color: 'pink',
            title: 'Home Lab Red Team Simulation',
            subtitle: 'Attack Chain · Active Directory · PTES',
            desc: 'Understanding real-world attack chains requires hands-on execution. I built a home lab environment mirroring enterprise infrastructure and executed a full multi-stage attack chain, documenting every phase against the PTES framework.',
            highlights: [
                'Initial recon and enumeration using Nmap and custom scripts',
                'Web application exploitation with SQL injection and XSS vectors',
                'Privilege escalation from standard user to domain admin',
                'Lateral movement across Active Directory using Pass-the-Hash',
                'Full attack narrative documented with remediation recommendations'
            ],
            tags: ['Kali Linux', 'Metasploit', 'Active Directory', 'Burp Suite', 'Nmap', 'SQLMap', 'PTES']
        },

        // ---- JOURNEY (Jobs) ----
        'job-nano': {
            icon: 'briefcase', color: 'cyan',
            title: 'Cloud Security Analyst',
            subtitle: 'Nano Technologies Limited · Dec 2024 to Present',
            desc: 'Currently working on securing multi-account AWS environments with a focus on network diagnostics, IAM hardening, and automated security monitoring. This role combines hands-on cloud engineering with security operations.',
            highlights: [
                'Diagnosing and resolving complex VPC routing failures across multi-account AWS setups',
                'Automated CloudWatch log parsing pipelines, cutting manual investigation overhead by 40%',
                'Strengthened IAM security postures enforcing least-privilege access controls',
                'Prevented unauthorized lateral movement through proactive policy auditing',
                'Collaborated with engineering teams to embed security into deployment workflows'
            ],
            tags: ['AWS', 'VPC', 'IAM', 'CloudWatch', 'Security Posture', 'Automation']
        },
        'job-xbiz': {
            icon: 'briefcase', color: 'violet',
            title: 'Cybersecurity Analyst',
            subtitle: 'X-Biz TechVentures · Jan 2021 to Jan 2022',
            desc: 'Led offensive security assessments on client-facing applications, identifying vulnerabilities before they could be exploited. Built custom tools to streamline repetitive security testing workflows.',
            highlights: [
                'Led reconnaissance and enumeration campaigns on web applications',
                'Uncovered critical API vulnerabilities including authentication bypasses',
                'Conducted SSL/TLS configuration reviews and certificate validation audits',
                'Built custom Burp Suite extensions to automate repetitive assessments',
                'Delivered detailed vulnerability reports with prioritized remediation guidance'
            ],
            tags: ['Burp Suite', 'API Testing', 'SSL/TLS', 'Reconnaissance', 'Vulnerability Assessment']
        },
        'job-cymune': {
            icon: 'briefcase', color: 'cyan',
            title: 'Security Analyst Intern',
            subtitle: 'Cymune · Jan 2020 to Dec 2020',
            desc: 'First professional exposure to live SOC operations. This experience shaped my foundation in real-time threat detection, alert triage, and security tool proficiency. It turned curiosity into a career calling.',
            highlights: [
                'Triaged brute-force and suspicious login alerts in a live SOC environment',
                'Conducted privilege audits across user accounts and service roles',
                'Contributed to internal detection rule development and tuning',
                'Gained hands-on experience with SIEM platforms and log correlation',
                'Developed foundational skills in incident documentation and escalation'
            ],
            tags: ['SOC', 'Alert Triage', 'SIEM', 'Privilege Audits', 'Detection Rules']
        },

        // ---- EDUCATION ----
        'edu-durham': {
            icon: 'graduation-cap', color: 'cyan',
            title: 'Cybersecurity',
            subtitle: 'Durham College',
            desc: 'Focused program covering advanced offensive and defensive security practices, preparing for real-world incident response and threat management scenarios.',
            highlights: [
                'Advanced offensive and defensive security techniques',
                'Threat intelligence gathering and analysis',
                'Real-world cyber incident handling and response procedures',
                'Security architecture design and evaluation',
                'Hands-on lab work with industry-standard security tools'
            ],
            tags: ['Threat Intelligence', 'Incident Handling', 'Offensive Security', 'Defense Strategies']
        },
        'edu-fanshawe': {
            icon: 'graduation-cap', color: 'violet',
            title: 'Information Security Management',
            subtitle: 'Fanshawe College',
            desc: 'Studied the governance and strategic side of cybersecurity, focusing on how organizations build, manage, and audit their security programs at scale.',
            highlights: [
                'Enterprise security governance and policy frameworks',
                'Risk management methodologies and assessment techniques',
                'Compliance-driven security strategies (ISO 27001, NIST)',
                'Security program management and maturity models',
                'Business continuity and disaster recovery planning'
            ],
            tags: ['Governance', 'Risk Management', 'Compliance', 'ISO 27001', 'NIST', 'BCP/DRP']
        },
        'edu-lpu': {
            icon: 'graduation-cap', color: 'cyan',
            title: 'B.Tech, Computer Science Engineering',
            subtitle: 'Lovely Professional University',
            desc: 'Built a strong technical foundation in computer science, covering everything from data structures and algorithms to systems programming and software engineering principles.',
            highlights: [
                'Data structures, algorithms, and computational theory',
                'Operating systems, computer networks, and database management',
                'Software development methodologies and engineering practices',
                'Object-oriented programming with Java and C++',
                'Capstone projects in network security and application development'
            ],
            tags: ['Computer Science', 'Data Structures', 'Algorithms', 'Java', 'C++', 'Networking', 'DBMS']
        }
    };

    // Build modal HTML from data
    function buildModalHTML(data) {
        let html = '';

        if (data.icon) {
            html += `<div class="modal-icon ${data.color}"><i data-lucide="${data.icon}"></i></div>`;
        }
        html += `<h2 class="modal-title">${data.title}</h2>`;
        if (data.subtitle) {
            html += `<p class="modal-subtitle">${data.subtitle}</p>`;
        }
        html += `<p class="modal-desc">${data.desc}</p>`;

        if (data.highlights && data.highlights.length) {
            html += '<div class="modal-divider"></div>';
            html += '<p class="modal-section-label">Key Highlights</p>';
            html += '<ul class="modal-list">';
            data.highlights.forEach(item => {
                html += `<li>${item}</li>`;
            });
            html += '</ul>';
        }

        if (data.tags && data.tags.length) {
            html += '<p class="modal-section-label">Technologies & Skills</p>';
            html += '<div class="modal-tags">';
            data.tags.forEach(tag => {
                html += `<span>${tag}</span>`;
            });
            html += '</div>';
        }

        return html;
    }

    // Open modal
    function openModal(key) {
        const data = modalData[key];
        if (!data) return;

        modalBody.innerHTML = buildModalHTML(data);
        // Re-render Lucide icons inside the modal
        if (window.lucide) lucide.createIcons({ nodes: modalBody.querySelectorAll('[data-lucide]') });

        detailModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    // Close modal
    function closeModal() {
        detailModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Attach click to all clickable cards
    document.querySelectorAll('.clickable-card').forEach(card => {
        card.addEventListener('click', (e) => {
            // Don't trigger modal if clicking a link inside the card
            if (e.target.closest('a')) return;
            const key = card.getAttribute('data-modal');
            openModal(key);
        });
    });

    // Close handlers
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && detailModal.classList.contains('active')) {
            closeModal();
        }
    });

    // ==============================================
    // EMAIL COPY FUNCTIONALITY
    // ==============================================
    const emailBtn = document.getElementById('email-copy-btn');
    if (emailBtn) {
        emailBtn.addEventListener('click', () => {
            const email = 'manideep.recovery@gmail.com';
            navigator.clipboard.writeText(email).then(() => {
                const msg = emailBtn.querySelector('.copy-success-msg');
                if (msg) {
                    msg.classList.add('visible');
                    setTimeout(() => {
                        msg.classList.remove('visible');
                    }, 2000);
                }
            }).catch(err => {
                console.error('Failed to copy email:', err);
            });
        });
    }

});
