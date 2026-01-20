/**
 * 贪吃蛇游戏 - 主游戏逻辑
 * 使用面向对象编程实现
 */

// 游戏配置
const GameConfig = {
    GRID_SIZE: 20,           // 网格大小
    INITIAL_SPEED: 150,      // 初始速度（毫秒）
    SPEED_INCREMENT: 10,     // 速度增量
    MAX_SPEED: 50,          // 最大速度
    FOOD_TYPES: [            // 食物类型配置（水果主题）
        {
            name: '苹果',
            color: '#ff0000',
            score: 10,
            probability: 0.25,
            effect: 'normal',
            fruitType: 'apple'
        },
        {
            name: '香蕉',
            color: '#ffcc00',
            score: 15,
            probability: 0.2,
            effect: 'normal',
            fruitType: 'banana'
        },
        {
            name: '草莓',
            color: '#ff3366',
            score: 20,
            probability: 0.15,
            effect: 'normal',
            fruitType: 'strawberry'
        },
        {
            name: '蓝莓',
            color: '#3366ff',
            score: 25,
            probability: 0.1,
            effect: 'normal',
            fruitType: 'blueberry'
        },
        {
            name: '葡萄',
            color: '#9933cc',
            score: 30,
            probability: 0.1,
            effect: 'normal',
            fruitType: 'grape'
        },
        {
            name: '西瓜',
            color: '#00cc66',
            score: 40,
            probability: 0.08,
            effect: 'doubleScore',
            fruitType: 'watermelon'
        },
        {
            name: '柠檬',
            color: '#ffff00',
            score: 5,
            probability: 0.05,
            effect: 'slowDown',
            fruitType: 'lemon'
        },
        {
            name: '樱桃',
            color: '#ff0066',
            score: 50,
            probability: 0.04,
            effect: 'speedUp',
            fruitType: 'cherry'
        },
        {
            name: '奇异果',
            color: '#66cc33',
            score: 35,
            probability: 0.03,
            effect: 'normal',
            fruitType: 'kiwi'
        }
    ],
    SPEED_LEVELS: {          // 速度等级
        SLOW: '慢速',
        NORMAL: '正常',
        FAST: '快速',
        EXTREME: '极速'
    },
    SOUND_ENABLED: true,     // 音效开关
    LEVELS: [                 // 等级配置
        { level: 1, name: '新手', requiredScore: 0 },
        { level: 2, name: '学徒', requiredScore: 200 },
        { level: 3, name: '熟练', requiredScore: 400 },
        { level: 4, name: '高手', requiredScore: 600 },
        { level: 5, name: '专家', requiredScore: 800 },
        { level: 6, name: '大师', requiredScore: 1000 },
        { level: 7, name: '宗师', requiredScore: 1500 },
        { level: 8, name: '传奇', requiredScore: 2000 },
        { level: 9, name: '神话', requiredScore: 3000 },
        { level: 10, name: '至尊', requiredScore: 5000 }
    ],
    SKIN_UNLOCK_SCORE: 200,   // 解锁皮肤所需的最低分数
    SNAKE_SKINS: [             // 蛇皮肤配置
        {
            id: 'default',
            name: '默认皮肤',
            headColor: '#00ff88',
            bodyColor: '#00cc66',
            eyeColor: '#000',
            unlocked: true,
            requiredLevel: 1
        },
        {
            id: 'fire',
            name: '火焰皮肤',
            headColor: '#ff3300',
            bodyColor: '#ff6600',
            eyeColor: '#ffff00',
            unlocked: false,
            requiredLevel: 3
        },
        {
            id: 'ice',
            name: '冰霜皮肤',
            headColor: '#00ccff',
            bodyColor: '#0099cc',
            eyeColor: '#ffffff',
            unlocked: false,
            requiredLevel: 4
        },
        {
            id: 'gold',
            name: '黄金皮肤',
            headColor: '#ffcc00',
            bodyColor: '#ff9900',
            eyeColor: '#000',
            unlocked: false,
            requiredLevel: 5
        },
        {
            id: 'rainbow',
            name: '彩虹皮肤',
            headColor: '#ff00ff',
            bodyColor: '#00ff88',
            eyeColor: '#ffffff',
            unlocked: false,
            requiredLevel: 7
        },
        {
            id: 'neon',
            name: '霓虹皮肤',
            headColor: '#00ff00',
            bodyColor: '#ff00ff',
            eyeColor: '#ffff00',
            unlocked: false,
            requiredLevel: 8
        }
    ]
};

/**
 * 蛇类
 */
class Snake {
    constructor() {
        this.reset();
    }

    reset() {
        // 初始位置在画布中央
        const startX = Math.floor(800 / GameConfig.GRID_SIZE / 2) * GameConfig.GRID_SIZE;
        const startY = Math.floor(600 / GameConfig.GRID_SIZE / 2) * GameConfig.GRID_SIZE;

        this.body = [
            { x: startX, y: startY },
            { x: startX - GameConfig.GRID_SIZE, y: startY },
            { x: startX - GameConfig.GRID_SIZE * 2, y: startY }
        ];
        this.direction = 'right';
        this.nextDirection = 'right';
        this.growPending = 0;
    }

    move() {
        // 更新方向
        this.direction = this.nextDirection;

        // 计算新头部位置
        const head = { ...this.body[0] };

        switch (this.direction) {
            case 'up':
                head.y -= GameConfig.GRID_SIZE;
                break;
            case 'down':
                head.y += GameConfig.GRID_SIZE;
                break;
            case 'left':
                head.x -= GameConfig.GRID_SIZE;
                break;
            case 'right':
                head.x += GameConfig.GRID_SIZE;
                break;
        }

        // 添加新头部
        this.body.unshift(head);

        // 如果不需要增长，移除尾部
        if (this.growPending > 0) {
            this.growPending--;
        } else {
            this.body.pop();
        }
    }

    changeDirection(newDirection) {
        // 防止直接反向移动
        const oppositeDirections = {
            'up': 'down',
            'down': 'up',
            'left': 'right',
            'right': 'left'
        };

        if (oppositeDirections[newDirection] !== this.direction) {
            this.nextDirection = newDirection;
        }
    }

    grow() {
        this.growPending += 1;
    }

    checkSelfCollision() {
        const head = this.body[0];

        // 检查头部是否与身体其他部分碰撞
        for (let i = 1; i < this.body.length; i++) {
            if (head.x === this.body[i].x && head.y === this.body[i].y) {
                return true;
            }
        }
        return false;
    }

    checkWallCollision(canvasWidth, canvasHeight) {
        const head = this.body[0];

        return head.x < 0 ||
               head.x >= canvasWidth ||
               head.y < 0 ||
               head.y >= canvasHeight;
    }

    getHead() {
        return this.body[0];
    }

    getLength() {
        return this.body.length;
    }
}

/**
 * 食物类
 */
class Food {
    constructor() {
        this.position = { x: 0, y: 0 };
        this.type = this.getRandomFoodType();
        this.spawn();
    }

    getRandomFoodType() {
        const totalProbability = GameConfig.FOOD_TYPES.reduce((sum, food) => sum + food.probability, 0);
        let random = Math.random() * totalProbability;

        for (const foodType of GameConfig.FOOD_TYPES) {
            if (random < foodType.probability) {
                return foodType;
            }
            random -= foodType.probability;
        }

        // 默认返回普通食物
        return GameConfig.FOOD_TYPES[0];
    }

    spawn(canvasWidth = 800, canvasHeight = 600, snakeBody = []) {
        const maxX = Math.floor(canvasWidth / GameConfig.GRID_SIZE);
        const maxY = Math.floor(canvasHeight / GameConfig.GRID_SIZE);

        // 边界检查
        if (maxX <= 0 || maxY <= 0) {
            console.error('画布尺寸无效');
            this.position = { x: GameConfig.GRID_SIZE, y: GameConfig.GRID_SIZE };
            return;
        }

        let validPosition = false;
        let attempts = 0;
        const maxAttempts = maxX * maxY * 2; // 最多尝试两倍于网格数量的次数

        while (!validPosition && attempts < maxAttempts) {
            this.position.x = Math.floor(Math.random() * maxX) * GameConfig.GRID_SIZE;
            this.position.y = Math.floor(Math.random() * maxY) * GameConfig.GRID_SIZE;

            // 边界检查
            if (this.position.x < 0 || this.position.x >= canvasWidth ||
                this.position.y < 0 || this.position.y >= canvasHeight) {
                attempts++;
                continue;
            }

            // 检查食物是否出现在蛇身上
            validPosition = true;
            for (const segment of snakeBody) {
                if (segment.x === this.position.x && segment.y === this.position.y) {
                    validPosition = false;
                    break;
                }
            }

            attempts++;
        }

        // 如果找不到有效位置，使用默认位置
        if (!validPosition) {
            console.warn('无法找到有效食物位置，使用默认位置');
            this.position = {
                x: Math.floor(maxX / 2) * GameConfig.GRID_SIZE,
                y: Math.floor(maxY / 2) * GameConfig.GRID_SIZE
            };
        }

        // 随机选择食物类型
        this.type = this.getRandomFoodType();
    }

    isEaten(snakeHead) {
        return snakeHead.x === this.position.x && snakeHead.y === this.position.y;
    }
}

/**
 * 粒子特效类
 */
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 3 + 1;
        this.speedX = Math.random() * 3 - 1.5;
        this.speedY = Math.random() * 3 - 1.5;
        this.life = 1.0;
        this.decay = Math.random() * 0.05 + 0.02;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= this.decay;
        return this.life > 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

/**
 * 粒子系统类
 */
class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    addParticles(x, y, count, color) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    update() {
        this.particles = this.particles.filter(particle => particle.update());
    }

    draw(ctx) {
        this.particles.forEach(particle => particle.draw(ctx));
    }

    clear() {
        this.particles = [];
    }
}

/**
 * 游戏板类 - 负责绘制
 */
class GameBoard {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.gridSize = GameConfig.GRID_SIZE;
        this.particleSystem = new ParticleSystem();
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawBackground() {
        // 绘制网格背景
        this.ctx.fillStyle = '#111';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制网格线
        this.ctx.strokeStyle = '#222';
        this.ctx.lineWidth = 0.5;

        // 垂直线
        for (let x = 0; x <= this.canvas.width; x += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }

        // 水平线
        for (let y = 0; y <= this.canvas.height; y += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }

        // 绘制边框
        this.ctx.strokeStyle = '#00ff88';
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawSnake(snake, currentSkin) {
        // 绘制蛇身
        snake.body.forEach((segment, index) => {
            // 蛇头
            if (index === 0) {
                this.drawHead(segment, snake.direction, currentSkin);
            }
            // 蛇身
            else {
                this.drawSegment(segment, index, currentSkin);
            }
        });
    }

    drawHead(position, direction, skin) {
        const { x, y } = position;
        const size = this.gridSize;
        const halfSize = size / 2;

        // 绘制头部主体
        this.ctx.fillStyle = skin.headColor;
        this.ctx.fillRect(x, y, size, size);

        // 绘制头部高光
        this.ctx.fillStyle = this.lightenColor(skin.headColor, 30);
        this.ctx.fillRect(x + 2, y + 2, size - 4, size - 4);

        // 绘制眼睛
        this.ctx.fillStyle = skin.eyeColor;
        const eyeSize = size / 5;

        switch (direction) {
            case 'right':
                this.ctx.fillRect(x + size - eyeSize - 2, y + eyeSize, eyeSize, eyeSize);
                this.ctx.fillRect(x + size - eyeSize - 2, y + size - eyeSize * 2, eyeSize, eyeSize);
                break;
            case 'left':
                this.ctx.fillRect(x + 2, y + eyeSize, eyeSize, eyeSize);
                this.ctx.fillRect(x + 2, y + size - eyeSize * 2, eyeSize, eyeSize);
                break;
            case 'up':
                this.ctx.fillRect(x + eyeSize, y + 2, eyeSize, eyeSize);
                this.ctx.fillRect(x + size - eyeSize * 2, y + 2, eyeSize, eyeSize);
                break;
            case 'down':
                this.ctx.fillRect(x + eyeSize, y + size - eyeSize - 2, eyeSize, eyeSize);
                this.ctx.fillRect(x + size - eyeSize * 2, y + size - eyeSize - 2, eyeSize, eyeSize);
                break;
        }
    }

    drawSegment(position, index, skin) {
        const { x, y } = position;
        const size = this.gridSize;

        // 根据皮肤类型绘制不同的身体效果
        if (skin.id === 'rainbow') {
            // 彩虹皮肤：每个段都有不同的颜色
            const hue = (index * 30) % 360;
            this.ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
        } else if (skin.id === 'neon') {
            // 霓虹皮肤：闪烁效果
            const time = Date.now() / 1000;
            const brightness = 0.5 + 0.5 * Math.sin(time * 5 + index);
            this.ctx.fillStyle = this.adjustColorBrightness(skin.bodyColor, brightness);
        } else {
            // 其他皮肤：渐变效果
            const gradient = this.ctx.createLinearGradient(x, y, x + size, y + size);
            gradient.addColorStop(0, this.darkenColor(skin.bodyColor, 20));
            gradient.addColorStop(1, skin.bodyColor);
            this.ctx.fillStyle = gradient;
        }

        this.ctx.fillRect(x, y, size, size);

        // 内部高光
        this.ctx.fillStyle = this.lightenColor(skin.bodyColor, 40);
        this.ctx.fillRect(x + 2, y + 2, size - 4, size - 4);

        // 绘制鳞片效果（每隔一段绘制）
        if (index % 3 === 0) {
            this.ctx.fillStyle = this.darkenColor(skin.bodyColor, 30);
            this.ctx.fillRect(x + size / 4, y + size / 4, size / 2, size / 2);
        }
    }

    drawFood(food) {
        const { x, y } = food.position;
        const size = this.gridSize;
        const halfSize = size / 2;
        const foodType = food.type;

        // 根据水果类型绘制不同的形状
        switch (foodType.fruitType) {
            case 'apple':
                this.drawApple(x, y, size, halfSize, foodType.color);
                break;
            case 'banana':
                this.drawBanana(x, y, size, halfSize, foodType.color);
                break;
            case 'strawberry':
                this.drawStrawberry(x, y, size, halfSize, foodType.color);
                break;
            case 'blueberry':
                this.drawBlueberry(x, y, size, halfSize, foodType.color);
                break;
            case 'grape':
                this.drawGrape(x, y, size, halfSize, foodType.color);
                break;
            case 'watermelon':
                this.drawWatermelon(x, y, size, halfSize, foodType.color);
                break;
            case 'lemon':
                this.drawLemon(x, y, size, halfSize, foodType.color);
                break;
            case 'cherry':
                this.drawCherry(x, y, size, halfSize, foodType.color);
                break;
            case 'kiwi':
                this.drawKiwi(x, y, size, halfSize, foodType.color);
                break;
            default:
                this.drawApple(x, y, size, halfSize, foodType.color);
        }

        // 添加发光效果
        this.ctx.shadowColor = foodType.color;
        this.ctx.shadowBlur = 15;
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
    }

    drawApple(x, y, size, halfSize, color) {
        // 绘制苹果主体
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(x + halfSize, y + halfSize, halfSize - 2, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制苹果高光
        this.ctx.fillStyle = this.lightenColor(color, 40);
        this.ctx.beginPath();
        this.ctx.arc(x + halfSize - 3, y + halfSize - 3, halfSize / 3, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制苹果叶子
        this.ctx.fillStyle = '#66cc33';
        this.ctx.beginPath();
        this.ctx.ellipse(x + halfSize + 5, y + 3, 4, 6, Math.PI / 4, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制苹果梗
        this.ctx.fillStyle = '#8b4513';
        this.ctx.fillRect(x + halfSize - 1, y + 2, 2, 4);
    }

    drawBanana(x, y, size, halfSize, color) {
        // 绘制香蕉主体（弯曲形状）
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.ellipse(x + halfSize, y + halfSize, halfSize - 2, halfSize - 4, Math.PI / 6, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制香蕉高光
        this.ctx.fillStyle = this.lightenColor(color, 50);
        this.ctx.beginPath();
        this.ctx.ellipse(x + halfSize - 2, y + halfSize - 2, halfSize / 3, halfSize / 2, Math.PI / 6, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制香蕉两端
        this.ctx.fillStyle = this.darkenColor(color, 20);
        this.ctx.beginPath();
        this.ctx.arc(x + halfSize - halfSize/2, y + halfSize, 3, 0, Math.PI * 2);
        this.ctx.arc(x + halfSize + halfSize/2, y + halfSize, 3, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawStrawberry(x, y, size, halfSize, color) {
        // 绘制草莓主体（心形）
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.moveTo(x + halfSize, y + size - 5);
        this.ctx.bezierCurveTo(
            x + halfSize, y + halfSize,
            x + size - 5, y + 5,
            x + halfSize, y + 5
        );
        this.ctx.bezierCurveTo(
            x + 5, y + 5,
            x + halfSize, y + halfSize,
            x + halfSize, y + size - 5
        );
        this.ctx.closePath();
        this.ctx.fill();

        // 绘制草莓籽
        this.ctx.fillStyle = '#ffcc00';
        const seeds = [
            [x + halfSize - 5, y + halfSize - 3],
            [x + halfSize + 5, y + halfSize - 3],
            [x + halfSize - 8, y + halfSize + 5],
            [x + halfSize + 8, y + halfSize + 5],
            [x + halfSize, y + halfSize + 10]
        ];
        seeds.forEach(seed => {
            this.ctx.beginPath();
            this.ctx.arc(seed[0], seed[1], 2, 0, Math.PI * 2);
            this.ctx.fill();
        });

        // 绘制草莓叶子
        this.ctx.fillStyle = '#66cc33';
        this.ctx.beginPath();
        this.ctx.ellipse(x + halfSize, y + 3, 6, 4, 0, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawBlueberry(x, y, size, halfSize, color) {
        // 绘制蓝莓主体
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(x + halfSize, y + halfSize, halfSize - 2, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制蓝莓高光
        this.ctx.fillStyle = this.lightenColor(color, 60);
        this.ctx.beginPath();
        this.ctx.arc(x + halfSize - 4, y + halfSize - 4, halfSize / 4, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制蓝莓小点
        this.ctx.fillStyle = this.darkenColor(color, 30);
        const dots = [
            [x + halfSize + 3, y + halfSize - 2],
            [x + halfSize - 3, y + halfSize + 3],
            [x + halfSize + 2, y + halfSize + 4]
        ];
        dots.forEach(dot => {
            this.ctx.beginPath();
            this.ctx.arc(dot[0], dot[1], 1.5, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }

    drawGrape(x, y, size, halfSize, color) {
        // 绘制葡萄串（多个小圆）
        const grapes = [
            [x + halfSize, y + halfSize - 5],
            [x + halfSize - 5, y + halfSize],
            [x + halfSize + 5, y + halfSize],
            [x + halfSize - 3, y + halfSize + 5],
            [x + halfSize + 3, y + halfSize + 5]
        ];

        grapes.forEach((grape, index) => {
            this.ctx.fillStyle = index % 2 === 0 ? color : this.lightenColor(color, 20);
            this.ctx.beginPath();
            this.ctx.arc(grape[0], grape[1], halfSize / 2, 0, Math.PI * 2);
            this.ctx.fill();
        });

        // 绘制葡萄梗
        this.ctx.fillStyle = '#8b4513';
        this.ctx.fillRect(x + halfSize - 1, y + halfSize - 8, 2, 5);
    }

    drawWatermelon(x, y, size, halfSize, color) {
        // 绘制西瓜主体（扇形）
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.moveTo(x + halfSize, y + halfSize);
        this.ctx.arc(x + halfSize, y + halfSize, halfSize - 2, 0, Math.PI, true);
        this.ctx.closePath();
        this.ctx.fill();

        // 绘制西瓜皮
        this.ctx.fillStyle = '#00cc66';
        this.ctx.beginPath();
        this.ctx.arc(x + halfSize, y + halfSize, halfSize - 2, 0, Math.PI, false);
        this.ctx.lineTo(x + halfSize, y + halfSize);
        this.ctx.closePath();
        this.ctx.fill();

        // 绘制西瓜籽
        this.ctx.fillStyle = '#000';
        const seeds = [
            [x + halfSize - 3, y + halfSize + 2],
            [x + halfSize + 3, y + halfSize + 4],
            [x + halfSize - 5, y + halfSize - 2],
            [x + halfSize + 5, y + halfSize - 4]
        ];
        seeds.forEach(seed => {
            this.ctx.beginPath();
            this.ctx.ellipse(seed[0], seed[1], 2, 1, Math.PI / 4, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }

    drawLemon(x, y, size, halfSize, color) {
        // 绘制柠檬主体（椭圆形）
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.ellipse(x + halfSize, y + halfSize, halfSize - 2, halfSize - 4, Math.PI / 8, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制柠檬纹理
        this.ctx.strokeStyle = this.darkenColor(color, 20);
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(x + halfSize - 4, y + halfSize - 2);
        this.ctx.lineTo(x + halfSize + 4, y + halfSize + 2);
        this.ctx.moveTo(x + halfSize - 2, y + halfSize + 4);
        this.ctx.lineTo(x + halfSize + 2, y + halfSize - 4);
        this.ctx.stroke();

        // 绘制柠檬两端
        this.ctx.fillStyle = this.darkenColor(color, 30);
        this.ctx.beginPath();
        this.ctx.arc(x + halfSize - halfSize/3, y + halfSize, 2, 0, Math.PI * 2);
        this.ctx.arc(x + halfSize + halfSize/3, y + halfSize, 2, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawCherry(x, y, size, halfSize, color) {
        // 绘制樱桃（两个小圆）
        this.ctx.fillStyle = color;

        // 第一个樱桃
        this.ctx.beginPath();
        this.ctx.arc(x + halfSize - 3, y + halfSize - 3, halfSize / 2, 0, Math.PI * 2);
        this.ctx.fill();

        // 第二个樱桃
        this.ctx.beginPath();
        this.ctx.arc(x + halfSize + 3, y + halfSize + 3, halfSize / 2, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制樱桃高光
        this.ctx.fillStyle = this.lightenColor(color, 50);
        this.ctx.beginPath();
        this.ctx.arc(x + halfSize - 5, y + halfSize - 5, 2, 0, Math.PI * 2);
        this.ctx.arc(x + halfSize + 1, y + halfSize + 1, 2, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制樱桃梗
        this.ctx.strokeStyle = '#8b4513';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(x + halfSize - 3, y + halfSize - 8);
        this.ctx.lineTo(x + halfSize - 3, y + halfSize - 3);
        this.ctx.moveTo(x + halfSize + 3, y + halfSize - 8);
        this.ctx.lineTo(x + halfSize + 3, y + halfSize + 3);
        this.ctx.stroke();
    }

    drawKiwi(x, y, size, halfSize, color) {
        // 绘制奇异果主体
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(x + halfSize, y + halfSize, halfSize - 2, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制奇异果中心
        this.ctx.fillStyle = '#ffcc00';
        this.ctx.beginPath();
        this.ctx.arc(x + halfSize, y + halfSize, halfSize / 3, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制奇异果籽
        this.ctx.fillStyle = '#000';
        const seeds = [];
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4;
            const radius = halfSize / 2;
            const seedX = x + halfSize + Math.cos(angle) * radius;
            const seedY = y + halfSize + Math.sin(angle) * radius;
            seeds.push([seedX, seedY]);
        }

        seeds.forEach(seed => {
            this.ctx.beginPath();
            this.ctx.arc(seed[0], seed[1], 1, 0, Math.PI * 2);
            this.ctx.fill();
        });

        // 绘制奇异果纹理
        this.ctx.strokeStyle = this.darkenColor(color, 20);
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI) / 2;
            const startX = x + halfSize + Math.cos(angle) * (halfSize / 3);
            const startY = y + halfSize + Math.sin(angle) * (halfSize / 3);
            const endX = x + halfSize + Math.cos(angle) * (halfSize - 4);
            const endY = y + halfSize + Math.sin(angle) * (halfSize - 4);
            this.ctx.moveTo(startX, startY);
            this.ctx.lineTo(endX, endY);
        }
        this.ctx.stroke();
    }

    lightenColor(color, percent) {
        const num = parseInt(color.slice(1), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;

        return `#${(
            0x1000000 +
            (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
            (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
            (B < 255 ? (B < 1 ? 0 : B) : 255)
        )
            .toString(16)
            .slice(1)}`;
    }

    darkenColor(color, percent) {
        const num = parseInt(color.slice(1), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) - amt;
        const G = (num >> 8 & 0x00FF) - amt;
        const B = (num & 0x0000FF) - amt;

        return `#${(
            0x1000000 +
            (R > 0 ? (R > 255 ? 255 : R) : 0) * 0x10000 +
            (G > 0 ? (G > 255 ? 255 : G) : 0) * 0x100 +
            (B > 0 ? (B > 255 ? 255 : B) : 0)
        )
            .toString(16)
            .slice(1)}`;
    }

    adjustColorBrightness(color, brightness) {
        // brightness: 0-1
        const num = parseInt(color.slice(1), 16);
        const R = Math.min(255, Math.max(0, (num >> 16) * brightness));
        const G = Math.min(255, Math.max(0, (num >> 8 & 0x00FF) * brightness));
        const B = Math.min(255, Math.max(0, (num & 0x0000FF) * brightness));

        return `#${(
            0x1000000 +
            Math.round(R) * 0x10000 +
            Math.round(G) * 0x100 +
            Math.round(B)
        )
            .toString(16)
            .slice(1)}`;
    }

    drawScore(score, highScore, length, speedLevel) {
        // 分数信息已经在HTML中显示，这里可以添加画布上的额外绘制
        // 例如：绘制当前速度的视觉指示器
        const indicatorSize = 10;
        const indicatorX = this.canvas.width - 20;
        const indicatorY = 20;

        this.ctx.fillStyle = this.getSpeedColor(speedLevel);
        this.ctx.beginPath();
        this.ctx.arc(indicatorX, indicatorY, indicatorSize, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制速度指示器发光效果
        this.ctx.shadowColor = this.getSpeedColor(speedLevel);
        this.ctx.shadowBlur = 15;
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
    }

    updateParticles() {
        this.particleSystem.update();
        this.particleSystem.draw(this.ctx);
    }

    getSpeedColor(speedLevel) {
        switch (speedLevel) {
            case GameConfig.SPEED_LEVELS.SLOW: return '#00ccff';
            case GameConfig.SPEED_LEVELS.NORMAL: return '#00ff88';
            case GameConfig.SPEED_LEVELS.FAST: return '#ffcc00';
            case GameConfig.SPEED_LEVELS.EXTREME: return '#ff416c';
            default: return '#00ff88';
        }
    }
}

/**
 * 音效管理器类
 */
class SoundManager {
    constructor() {
        this.sounds = {};
        this.enabled = GameConfig.SOUND_ENABLED;
        this.init();
    }

    init() {
        // 创建音效上下文
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.createSounds();
        } catch (e) {
            console.warn('Web Audio API 不支持，音效已禁用');
            this.enabled = false;
        }
    }

    createSounds() {
        // 吃食物音效
        this.sounds.eat = this.createBeepSound(800, 0.3, 'sawtooth');

        // 游戏开始音效
        this.sounds.start = this.createBeepSound(600, 0.2, 'sine');

        // 游戏结束音效
        this.sounds.gameOver = this.createBeepSound(300, 0.5, 'square');

        // 移动音效
        this.sounds.move = this.createBeepSound(200, 0.1, 'sine');
    }

    createBeepSound(frequency, duration, type) {
        return () => {
            if (!this.enabled || !this.audioContext) return;

            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            oscillator.frequency.value = frequency;
            oscillator.type = type;

            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        };
    }

    play(soundName) {
        if (this.enabled && this.sounds[soundName]) {
            this.sounds[soundName]();
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
}

/**
 * 游戏主类
 */
class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.board = new GameBoard(this.canvas);
        this.snake = new Snake();
        this.food = new Food();
        this.soundManager = new SoundManager();

        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.gameSpeed = GameConfig.INITIAL_SPEED;
        this.speedLevel = GameConfig.SPEED_LEVELS.NORMAL;
        this.currentLevel = this.calculateLevel(this.highScore);
        this.currentSkin = this.loadCurrentSkin();
        this.gameState = 'idle'; // idle, running, paused, gameOver
        this.gameLoop = null;
        this.lastUpdateTime = 0;

        this.init();
    }

    init() {
        // 初始化UI元素
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('high-score');
        this.lengthElement = document.getElementById('length');
        this.speedElement = document.getElementById('speed');
        this.levelElement = document.getElementById('level');

        this.overlay = document.getElementById('game-overlay');
        this.overlayTitle = document.getElementById('overlay-title');
        this.overlayMessage = document.getElementById('overlay-message');

        // 更新初始显示
        this.updateUI();

        // 绑定事件
        this.bindEvents();

        // 初始绘制
        this.draw();
    }

    bindEvents() {
        // 键盘控制
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));

        // 按钮控制
        document.getElementById('btn-start').addEventListener('click', () => this.start());
        document.getElementById('btn-pause').addEventListener('click', () => this.pause());
        document.getElementById('btn-restart').addEventListener('click', () => this.restart());
        document.getElementById('btn-speed').addEventListener('click', () => this.toggleSpeed());
        document.getElementById('btn-sound').addEventListener('click', () => this.toggleSound());
        document.getElementById('btn-skin').addEventListener('click', () => this.showSkinModal());

        // 覆盖层按钮
        document.getElementById('start-btn').addEventListener('click', () => {
            if (this.gameState === 'gameOver') {
                this.restart();
            } else {
                this.start();
            }
        });
        document.getElementById('pause-btn').addEventListener('click', () => this.pause());
        document.getElementById('restart-btn').addEventListener('click', () => this.restart());

        // 触摸控制
        document.querySelectorAll('.touch-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const direction = e.currentTarget.dataset.direction;
                this.snake.changeDirection(direction);

                // 添加触摸反馈
                e.currentTarget.classList.add('active');
                setTimeout(() => {
                    e.currentTarget.classList.remove('active');
                }, 200);
            });

            // 添加触摸开始和结束事件
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                btn.classList.add('active');
            });

            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                btn.classList.remove('active');
            });
        });

        // 防止触摸滚动
        document.addEventListener('touchmove', (e) => {
            if (this.gameState === 'running') {
                e.preventDefault();
            }
        }, { passive: false });

        // 添加滑动手势支持
        this.setupSwipeControls();
    }

    handleKeyPress(e) {
        if (this.gameState !== 'running') return;

        switch (e.key.toLowerCase()) {
            case 'arrowup':
            case 'w':
                this.snake.changeDirection('up');
                break;
            case 'arrowdown':
            case 's':
                this.snake.changeDirection('down');
                break;
            case 'arrowleft':
            case 'a':
                this.snake.changeDirection('left');
                break;
            case 'arrowright':
            case 'd':
                this.snake.changeDirection('right');
                break;
            case ' ':
                this.pause();
                break;
        }
    }

    start() {
        if (this.gameState === 'running') return;

        if (this.gameState === 'gameOver') {
            this.restart();
            return;
        }

        this.gameState = 'running';
        this.soundManager.play('start');
        this.updateOverlay();
        this.lastUpdateTime = performance.now();
        this.gameLoop = requestAnimationFrame((time) => this.update(time));
    }

    pause() {
        if (this.gameState !== 'running') return;

        this.gameState = 'paused';
        cancelAnimationFrame(this.gameLoop);
        this.updateOverlay();
    }

    restart() {
        cancelAnimationFrame(this.gameLoop);

        this.snake.reset();
        this.food.spawn(this.canvas.width, this.canvas.height, this.snake.body);
        this.score = 0;
        this.gameSpeed = GameConfig.INITIAL_SPEED;
        this.speedLevel = GameConfig.SPEED_LEVELS.NORMAL;
        this.gameState = 'idle';

        this.updateUI();
        this.updateOverlay();
        this.draw();
    }

    toggleSpeed() {
        const speeds = [
            { level: GameConfig.SPEED_LEVELS.SLOW, value: 200 },
            { level: GameConfig.SPEED_LEVELS.NORMAL, value: 150 },
            { level: GameConfig.SPEED_LEVELS.FAST, value: 100 },
            { level: GameConfig.SPEED_LEVELS.EXTREME, value: 50 }
        ];

        const currentIndex = speeds.findIndex(s => s.level === this.speedLevel);
        const nextIndex = (currentIndex + 1) % speeds.length;

        this.speedLevel = speeds[nextIndex].level;
        this.gameSpeed = speeds[nextIndex].value;

        this.updateUI();
    }

    toggleSound() {
        const enabled = this.soundManager.toggle();
        const soundBtn = document.getElementById('btn-sound');

        if (enabled) {
            soundBtn.innerHTML = '<i class="fas fa-volume-up"></i> 音效开';
            soundBtn.classList.remove('btn-secondary');
            soundBtn.classList.add('btn-success');
        } else {
            soundBtn.innerHTML = '<i class="fas fa-volume-mute"></i> 音效关';
            soundBtn.classList.remove('btn-success');
            soundBtn.classList.add('btn-secondary');
        }
    }

    setupSwipeControls() {
        let touchStartX = 0;
        let touchStartY = 0;
        const minSwipeDistance = 30;

        const gameArea = document.querySelector('.game-area');

        gameArea.addEventListener('touchstart', (e) => {
            if (this.gameState !== 'running') return;

            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }, { passive: true });

        gameArea.addEventListener('touchend', (e) => {
            if (this.gameState !== 'running') return;

            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;

            const dx = touchEndX - touchStartX;
            const dy = touchEndY - touchStartY;

            // 确定主要滑动方向
            if (Math.abs(dx) > Math.abs(dy)) {
                // 水平滑动
                if (Math.abs(dx) > minSwipeDistance) {
                    if (dx > 0) {
                        this.snake.changeDirection('right');
                    } else {
                        this.snake.changeDirection('left');
                    }
                }
            } else {
                // 垂直滑动
                if (Math.abs(dy) > minSwipeDistance) {
                    if (dy > 0) {
                        this.snake.changeDirection('down');
                    } else {
                        this.snake.changeDirection('up');
                    }
                }
            }
        }, { passive: true });
    }

    update(currentTime) {
        if (this.gameState !== 'running') return;

        const deltaTime = currentTime - this.lastUpdateTime;

        if (deltaTime >= this.gameSpeed) {
            // 移动蛇
            this.snake.move();

            // 检查碰撞
            if (this.checkCollisions()) {
                this.gameOver();
                return;
            }

            // 检查是否吃到食物
            if (this.food.isEaten(this.snake.getHead())) {
                this.handleFoodEaten();
            }

            // 更新显示
            this.updateUI();
            this.draw();

            this.lastUpdateTime = currentTime;
        }

        this.gameLoop = requestAnimationFrame((time) => this.update(time));
    }

    checkCollisions() {
        return this.snake.checkWallCollision(this.canvas.width, this.canvas.height) ||
               this.snake.checkSelfCollision();
    }

    handleFoodEaten() {
        const foodType = this.food.type;

        // 播放吃食物音效
        this.soundManager.play('eat');

        // 根据食物类型计算分数
        let scoreToAdd = foodType.score;
        let growCount = 1;

        // 处理食物特效
        switch (foodType.effect) {
            case 'speedUp':
                // 加速效果：游戏速度加快
                if (this.gameSpeed > GameConfig.MAX_SPEED + 20) {
                    this.gameSpeed = Math.max(this.gameSpeed - 20, GameConfig.MAX_SPEED);
                    this.updateSpeedLevel();
                }
                break;

            case 'slowDown':
                // 减速效果：游戏速度减慢
                this.gameSpeed = Math.min(this.gameSpeed + 30, 300);
                this.updateSpeedLevel();
                break;

            case 'doubleScore':
                // 双倍分数效果
                scoreToAdd *= 2;
                growCount = 2; // 双倍食物让蛇增长更多
                break;
        }

        // 增加分数
        this.score += scoreToAdd;

        // 更新最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);

            // 检查等级提升
            this.checkLevelUp();
        }

        // 蛇增长（根据食物类型可能增长更多）
        for (let i = 0; i < growCount; i++) {
            this.snake.grow();
        }

        // 生成新食物
        this.food.spawn(this.canvas.width, this.canvas.height, this.snake.body);

        // 每吃5个食物增加速度（普通增长）
        if (this.snake.getLength() % 5 === 0 && this.gameSpeed > GameConfig.MAX_SPEED) {
            this.gameSpeed = Math.max(this.gameSpeed - GameConfig.SPEED_INCREMENT, GameConfig.MAX_SPEED);
            this.updateSpeedLevel();
        }

        // 添加食物吃到的动画效果
        this.addFoodEatenEffect(foodType);

        // 显示食物特效提示
        this.showFoodEffectMessage(foodType);
    }

    calculateLevel(score) {
        // 根据分数计算等级
        for (let i = GameConfig.LEVELS.length - 1; i >= 0; i--) {
            if (score >= GameConfig.LEVELS[i].requiredScore) {
                return GameConfig.LEVELS[i];
            }
        }
        return GameConfig.LEVELS[0];
    }

    checkLevelUp() {
        const newLevel = this.calculateLevel(this.highScore);

        if (newLevel.level > this.currentLevel.level) {
            // 等级提升
            this.currentLevel = newLevel;
            this.showLevelUpMessage(newLevel);
            return true;
        }
        return false;
    }

    showLevelUpMessage(level) {
        // 创建等级提升提示元素
        const levelUpMessage = document.createElement('div');
        levelUpMessage.className = 'level-up-message';
        levelUpMessage.innerHTML = `
            <div class="level-up-content">
                <i class="fas fa-trophy"></i>
                <h3>等级提升！</h3>
                <p>达到 ${level.name} ${level.level}级</p>
                ${level.level * 200 >= GameConfig.SKIN_UNLOCK_SCORE ?
                    '<p class="skin-unlock">🎨 皮肤库已解锁！</p>' : ''}
            </div>
        `;

        levelUpMessage.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
            animation: fadeIn 0.5s ease;
        `;

        // 添加到页面
        document.body.appendChild(levelUpMessage);

        // 3秒后移除
        setTimeout(() => {
            if (levelUpMessage.parentNode) {
                levelUpMessage.parentNode.removeChild(levelUpMessage);
            }
        }, 3000);
    }

    loadCurrentSkin() {
        // 从本地存储加载已解锁的皮肤
        this.loadSkinUnlockStatus();

        // 从本地存储加载当前皮肤
        const savedSkinId = localStorage.getItem('snakeCurrentSkin') || 'default';
        const skin = GameConfig.SNAKE_SKINS.find(s => s.id === savedSkinId) || GameConfig.SNAKE_SKINS[0];

        // 检查皮肤是否已解锁，如果未解锁则使用默认皮肤
        if (!skin.unlocked) {
            return GameConfig.SNAKE_SKINS[0];
        }

        return skin;
    }

    loadSkinUnlockStatus() {
        // 从本地存储加载皮肤解锁状态
        const unlockedSkinsJson = localStorage.getItem('snakeUnlockedSkins');
        if (unlockedSkinsJson) {
            const unlockedSkins = JSON.parse(unlockedSkinsJson);
            GameConfig.SNAKE_SKINS.forEach(skin => {
                skin.unlocked = unlockedSkins.includes(skin.id);
            });
        } else {
            // 初始状态：只有默认皮肤已解锁
            GameConfig.SNAKE_SKINS.forEach(skin => {
                skin.unlocked = skin.id === 'default';
            });
            this.saveSkinUnlockStatus();
        }

        // 根据当前等级解锁皮肤
        this.unlockSkinsByLevel();
    }

    unlockSkinsByLevel() {
        // 根据等级解锁皮肤
        GameConfig.SNAKE_SKINS.forEach(skin => {
            if (!skin.unlocked && this.currentLevel.level >= skin.requiredLevel) {
                skin.unlocked = true;
            }
        });

        // 保存解锁状态
        this.saveSkinUnlockStatus();
    }

    saveSkinUnlockStatus() {
        // 保存皮肤解锁状态
        const unlockedSkins = GameConfig.SNAKE_SKINS
            .filter(skin => skin.unlocked)
            .map(skin => skin.id);

        localStorage.setItem('snakeUnlockedSkins', JSON.stringify(unlockedSkins));
    }

    changeSkin(skinId) {
        const skin = GameConfig.SNAKE_SKINS.find(s => s.id === skinId);
        if (skin && skin.unlocked) {
            this.currentSkin = skin;
            localStorage.setItem('snakeCurrentSkin', skinId);
            this.draw(); // 重新绘制以应用新皮肤
            return true;
        }
        return false;
    }

    getUnlockedSkins() {
        return GameConfig.SNAKE_SKINS.filter(skin => skin.unlocked);
    }

    showSkinModal() {
        // 检查是否已解锁皮肤库
        if (this.highScore < GameConfig.SKIN_UNLOCK_SCORE) {
            this.showSkinLockedMessage();
            return;
        }

        const modal = document.getElementById('skin-modal');
        const skinGrid = document.getElementById('skin-grid');

        // 清空皮肤网格
        skinGrid.innerHTML = '';

        // 生成皮肤卡片
        GameConfig.SNAKE_SKINS.forEach(skin => {
            const skinCard = document.createElement('div');
            skinCard.className = `skin-card ${skin.unlocked ? '' : 'locked'} ${skin.id === this.currentSkin.id ? 'selected' : ''}`;
            skinCard.dataset.skinId = skin.id;

            // 皮肤预览
            const preview = document.createElement('div');
            preview.className = 'skin-preview';
            preview.style.background = `linear-gradient(135deg, ${skin.headColor}, ${skin.bodyColor})`;
            preview.innerHTML = `<i class="fas fa-snake"></i>`;

            // 皮肤信息
            const skinInfo = document.createElement('div');
            skinInfo.innerHTML = `
                <h3>${skin.name}</h3>
                ${skin.unlocked ?
                    `<p>等级 ${skin.requiredLevel}+</p>` :
                    `<p class="locked-text">需要等级 ${skin.requiredLevel}</p>`
                }
                ${skin.id === this.currentSkin.id ? '<p><strong>使用中</strong></p>' : ''}
            `;

            skinCard.appendChild(preview);
            skinCard.appendChild(skinInfo);

            // 添加点击事件
            if (skin.unlocked) {
                skinCard.addEventListener('click', () => this.selectSkin(skin.id));
            }

            skinGrid.appendChild(skinCard);
        });

        // 显示模态窗口
        modal.style.display = 'flex';

        // 添加关闭事件
        const closeBtn = document.querySelector('.modal-close');
        closeBtn.onclick = () => {
            modal.style.display = 'none';
        };

        // 点击模态窗口外部关闭
        modal.onclick = (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        };
    }

    selectSkin(skinId) {
        if (this.changeSkin(skinId)) {
            // 更新选中状态
            document.querySelectorAll('.skin-card').forEach(card => {
                card.classList.remove('selected');
                if (card.dataset.skinId === skinId) {
                    card.classList.add('selected');
                }
            });

            // 显示皮肤切换提示
            this.showSkinChangeMessage(skinId);
        }
    }

    showSkinChangeMessage(skinId) {
        const skin = GameConfig.SNAKE_SKINS.find(s => s.id === skinId);
        if (!skin) return;

        const message = document.createElement('div');
        message.className = 'skin-change-message';
        message.innerHTML = `
            <div class="skin-change-content">
                <div class="skin-change-preview" style="background: linear-gradient(135deg, ${skin.headColor}, ${skin.bodyColor})">
                    <i class="fas fa-snake"></i>
                </div>
                <p>已切换为 <strong>${skin.name}</strong></p>
            </div>
        `;

        message.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(0, 0, 0, 0.8);
            color: #fff;
            padding: 15px 20px;
            border-radius: 15px;
            border-left: 4px solid ${skin.headColor};
            z-index: 1000;
            animation: slideInRight 0.5s ease, fadeOut 0.5s ease 2.5s forwards;
        `;

        document.body.appendChild(message);

        setTimeout(() => {
            if (message.parentNode) {
                message.parentNode.removeChild(message);
            }
        }, 3000);
    }

    showSkinLockedMessage() {
        const message = document.createElement('div');
        message.className = 'skin-locked-message';
        message.innerHTML = `
            <div class="skin-locked-content">
                <i class="fas fa-lock"></i>
                <p>皮肤库未解锁</p>
                <p>需要达到 <strong>200分</strong> 才能解锁皮肤库</p>
                <p>当前最高分: ${this.highScore}</p>
            </div>
        `;

        message.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.9);
            color: #fff;
            padding: 30px;
            border-radius: 20px;
            border: 3px solid #ff416c;
            z-index: 1000;
            text-align: center;
            animation: fadeIn 0.5s ease;
        `;

        document.body.appendChild(message);

        setTimeout(() => {
            if (message.parentNode) {
                message.parentNode.removeChild(message);
            }
        }, 3000);
    }

    showFoodEffectMessage(foodType) {
        // 创建特效提示元素
        const effectMessage = document.createElement('div');
        effectMessage.className = 'food-effect-message';
        effectMessage.textContent = `吃到${foodType.name}！+${foodType.score}分`;
        effectMessage.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: ${foodType.color};
            padding: 10px 20px;
            border-radius: 20px;
            font-family: 'Orbitron', sans-serif;
            font-weight: bold;
            font-size: 1.2rem;
            z-index: 100;
            pointer-events: none;
            animation: floatUp 1s ease-out forwards;
        `;

        // 添加到游戏区域
        const gameArea = document.querySelector('.game-area');
        gameArea.appendChild(effectMessage);

        // 动画结束后移除
        setTimeout(() => {
            if (effectMessage.parentNode) {
                effectMessage.parentNode.removeChild(effectMessage);
            }
        }, 1000);
    }

    updateSpeedLevel() {
        if (this.gameSpeed >= 180) {
            this.speedLevel = GameConfig.SPEED_LEVELS.SLOW;
        } else if (this.gameSpeed >= 120) {
            this.speedLevel = GameConfig.SPEED_LEVELS.NORMAL;
        } else if (this.gameSpeed >= 70) {
            this.speedLevel = GameConfig.SPEED_LEVELS.FAST;
        } else {
            this.speedLevel = GameConfig.SPEED_LEVELS.EXTREME;
        }
    }

    addFoodEatenEffect(foodType) {
        // 添加粒子效果
        const head = this.snake.getHead();
        this.board.particleSystem.addParticles(
            head.x + this.board.gridSize / 2,
            head.y + this.board.gridSize / 2,
            15,
            foodType.color
        );

        // 添加分数动画效果
        const scoreElement = document.getElementById('score');
        scoreElement.classList.add('pulse');
        setTimeout(() => {
            scoreElement.classList.remove('pulse');
        }, 500);
    }

    gameOver() {
        this.gameState = 'gameOver';
        cancelAnimationFrame(this.gameLoop);
        this.soundManager.play('gameOver');
        this.updateOverlay();

        // 添加游戏结束粒子效果
        const head = this.snake.getHead();
        for (let i = 0; i < 30; i++) {
            this.board.particleSystem.addParticles(
                head.x + this.board.gridSize / 2,
                head.y + this.board.gridSize / 2,
                1,
                '#ff416c'
            );
        }

        // 添加游戏结束效果
        this.canvas.classList.add('game-over');
    }

    draw() {
        this.board.clear();
        this.board.drawBackground();
        this.board.drawSnake(this.snake, this.currentSkin);
        this.board.drawFood(this.food);
        this.board.drawScore(this.score, this.highScore, this.snake.getLength(), this.speedLevel);
        this.board.updateParticles();
    }

    updateUI() {
        this.scoreElement.textContent = this.score;
        this.highScoreElement.textContent = this.highScore;
        this.lengthElement.textContent = this.snake.getLength();
        this.speedElement.textContent = this.speedLevel;

        // 更新等级显示
        const levelElement = document.getElementById('level');
        if (levelElement) {
            levelElement.textContent = `${this.currentLevel.name} ${this.currentLevel.level}`;
        }
    }

    updateOverlay() {
        const container = document.querySelector('.container');

        // 更新容器类
        container.classList.remove('game-running', 'game-paused', 'game-over');
        if (this.gameState === 'running') {
            container.classList.add('game-running');
        } else if (this.gameState === 'paused') {
            container.classList.add('game-paused');
        } else if (this.gameState === 'gameOver') {
            container.classList.add('game-over');
        }

        // 更新覆盖层内容
        switch (this.gameState) {
            case 'idle':
                this.overlayTitle.textContent = '贪吃蛇游戏';
                this.overlayMessage.textContent = '点击开始按钮开始游戏';
                document.getElementById('start-btn').style.display = 'flex';
                document.getElementById('pause-btn').style.display = 'none';
                break;

            case 'paused':
                this.overlayTitle.textContent = '游戏暂停';
                this.overlayMessage.textContent = `当前分数: ${this.score} | 长度: ${this.snake.getLength()}`;
                document.getElementById('start-btn').style.display = 'flex';
                document.getElementById('start-btn').innerHTML = '<i class="fas fa-play"></i> 继续游戏';
                document.getElementById('pause-btn').style.display = 'none';
                break;

            case 'gameOver':
                this.overlayTitle.textContent = '游戏结束';
                this.overlayMessage.textContent = `最终分数: ${this.score} | 最高分: ${this.highScore}`;
                document.getElementById('start-btn').style.display = 'flex';
                document.getElementById('start-btn').innerHTML = '<i class="fas fa-redo"></i> 重新开始';
                document.getElementById('pause-btn').style.display = 'none';
                break;

            case 'running':
                this.overlay.style.display = 'none';
                break;
        }

        // 显示/隐藏覆盖层
        this.overlay.style.display = this.gameState === 'running' ? 'none' : 'flex';
    }
}

// 页面加载完成后初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    const game = new Game();

    // 将游戏实例暴露给全局，方便调试
    window.game = game;

    // 添加加载完成提示
    console.log('贪吃蛇游戏已加载完成！');
    console.log('控制方式：');
    console.log('- 方向键或WASD控制移动');
    console.log('- 空格键暂停/继续');
    console.log('- 点击按钮控制游戏状态');
});