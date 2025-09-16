document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    const messageElement = document.getElementById('main-message');
    const signatureElement = document.getElementById('signature');

    let width, height;
    let particles = [];
    let mouse = { x: null, y: null, radius: 100 };
    let isHeartFormed = false;
    let textAnimationTimeout;

    const messages = [
        "嗨，卢璐",
        "我是你老板。",
        "听说代码能画出动态的爱心，",
        "我想，或许它也能为你创造一片星空。",
        "你点一下屏幕试试？"
    ];

    function resizeCanvas() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.x;
        mouse.y = e.y;
    });
    
    // 适配移动端触摸
    window.addEventListener('touchmove', (e) => {
        e.preventDefault();
        if (e.touches.length > 0) {
            mouse.x = e.touches[0].clientX;
            mouse.y = e.touches[0].clientY;
        }
    }, { passive: false });

    window.addEventListener('click', () => {
        if (!isHeartFormed) {
            formHeart();
            isHeartFormed = true;
            clearTimeout(textAnimationTimeout); // 停止开场白
            messageElement.textContent = ''; // 清空开场白
        }
    });
    
     window.addEventListener('touchend', () => {
        if (!isHeartFormed) {
            formHeart();
            isHeartFormed = true;
            clearTimeout(textAnimationTimeout);
            messageElement.textContent = '';
        }
    });

    class Particle {
        constructor(x, y) {
            this.x = x || Math.random() * width;
            this.y = y || Math.random() * height;
            this.size = Math.random() * 1.5 + 1;
            this.speedX = Math.random() * 2 - 1;
            this.speedY = Math.random() * 2 - 1;
            this.color = `hsl(${Math.random() * 60 + 270}, 100%, 80%)`; // 粉紫色调
            this.targetX = null;
            this.targetY = null;
            this.ease = 0.05 + Math.random() * 0.05;
        }

        update() {
            if (this.targetX !== null) {
                this.x += (this.targetX - this.x) * this.ease;
                this.y += (this.targetY - this.y) * this.ease;
            } else {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < mouse.radius) {
                    this.x -= dx / 10;
                    this.y -= dy / 10;
                } else {
                    this.x += this.speedX;
                    this.y += this.speedY;

                    if (this.x > width || this.x < 0) this.speedX *= -1;
                    if (this.y > height || this.y < 0) this.speedY *= -1;
                }
            }
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function init(count = 200) {
        particles = [];
        for (let i = 0; i < count; i++) {
            particles.push(new Particle());
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        for (let particle of particles) {
            particle.update();
            particle.draw();
        }
        requestAnimationFrame(animate);
    }

    function formHeart() {
        const heartPoints = [];
        const scale = Math.min(width, height) / 30; // 调整爱心大小
        for (let t = 0; t < Math.PI * 2; t += 0.05) {
            let x = 16 * Math.pow(Math.sin(t), 3);
            let y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            heartPoints.push({ x: x * scale + width / 2, y: y * scale + height / 2 });
        }

        for (let i = 0; i < particles.length; i++) {
            const point = heartPoints[i % heartPoints.length];
            particles[i].targetX = point.x;
            particles[i].targetY = point.y;
        }

        // 显示最终信息
        setTimeout(() => {
            const finalMessage = "够闪不？哈哈哈哈哈。";
            typeMessage(finalMessage, messageElement, () => {
                signatureElement.textContent = "祝你天天开心";
                signatureElement.style.opacity = 1;
            });
        }, 2000); // 等待爱心成型
    }

    function typeMessage(fullText, element, callback) {
        let i = 0;
        function typing() {
            if (i < fullText.length) {
                element.textContent += fullText.charAt(i);
                i++;
                setTimeout(typing, 120);
            } else if (callback) {
                callback();
            }
        }
        typing();
    }
    
    function typeIntro(messages, element, index = 0) {
        if (index >= messages.length || isHeartFormed) return;
        element.textContent = '';
        typeMessage(messages[index], element, () => {
            textAnimationTimeout = setTimeout(() => {
                typeIntro(messages, element, index + 1);
            }, 1500); // 每句话之间的停顿
        });
    }

    init();
    animate();
    typeIntro(messages, messageElement);
});