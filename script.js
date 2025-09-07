document.addEventListener('DOMContentLoaded', () => {
    // 获取DOM元素
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const restartBtn = document.getElementById('restart-btn');
    const speedSlider = document.getElementById('speed-slider');
    const speedValue = document.getElementById('speed-value');
    
    // 游戏配置
    const gridSize = 20; // 网格大小
    const tileCount = canvas.width / gridSize; // 网格数量
    let speed = 7; // 游戏速度
    
    // 游戏状态
    let gameRunning = false;
    let gamePaused = false;
    let gameOver = false;
    let score = 0;
    
    // 蛇的初始位置和速度
    let snake = [
        { x: 5, y: 5 }
    ];
    let velocityX = 0;
    let velocityY = 0;
    
    // 食物位置
    let food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    // 游戏循环
    let gameInterval;
    
    // 初始化游戏
    function initGame() {
        snake = [{ x: 5, y: 5 }];
        velocityX = 0;
        velocityY = 0;
        score = 0;
        scoreElement.textContent = score;
        gameOver = false;
        // 重置速度为滑块当前值
        speed = parseInt(speedSlider.value);
        speedValue.textContent = speed;
        generateFood();
    }
    
    // 开始游戏
    function startGame() {
        if (gameOver) {
            initGame();
        }
        
        if (!gameRunning) {
            gameRunning = true;
            gamePaused = false;
            gameInterval = setInterval(gameLoop, 1000 / speed);
            startBtn.textContent = '继续游戏';
        } else if (gamePaused) {
            gamePaused = false;
            gameInterval = setInterval(gameLoop, 1000 / speed);
        }
    }
    
    // 暂停游戏
    function pauseGame() {
        if (gameRunning && !gamePaused) {
            gamePaused = true;
            clearInterval(gameInterval);
        }
    }
    
    // 重新开始游戏
    function restartGame() {
        clearInterval(gameInterval);
        initGame();
        gameRunning = false;
        gamePaused = false;
        startBtn.textContent = '开始游戏';
        drawGame(); // 立即绘制初始状态
    }
    
    // 游戏主循环
    function gameLoop() {
        if (gameOver) {
            clearInterval(gameInterval);
            gameRunning = false;
            startBtn.textContent = '开始游戏';
            return;
        }
        
        updateSnake();
        checkCollision();
        drawGame();
    }
    
    // 更新蛇的位置
    function updateSnake() {
        // 创建新的蛇头
        const head = { x: snake[0].x + velocityX, y: snake[0].y + velocityY };
        snake.unshift(head); // 添加到蛇身前面
        
        // 检查是否吃到食物
        if (head.x === food.x && head.y === food.y) {
            score += 10;
            scoreElement.textContent = score;
            generateFood();
            // 每得100分增加速度，但不超过滑块最大值
            if (score % 100 === 0 && speed < parseInt(speedSlider.max)) {
                speed += 1;
                speedSlider.value = speed;
                speedValue.textContent = speed;
                clearInterval(gameInterval);
                gameInterval = setInterval(gameLoop, 1000 / speed);
            }
        } else {
            snake.pop(); // 如果没吃到食物，移除尾部
        }
    }
    
    // 检查碰撞
    function checkCollision() {
        const head = snake[0];
        
        // 检查是否撞墙
        if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
            gameOver = true;
        }
        
        // 检查是否撞到自己
        for (let i = 1; i < snake.length; i++) {
            if (head.x === snake[i].x && head.y === snake[i].y) {
                gameOver = true;
                break;
            }
        }
    }
    
    // 生成食物
    function generateFood() {
        // 确保食物不会生成在蛇身上
        let newFood;
        let foodOnSnake;
        
        do {
            foodOnSnake = false;
            newFood = {
                x: Math.floor(Math.random() * tileCount),
                y: Math.floor(Math.random() * tileCount)
            };
            
            // 检查食物是否在蛇身上
            for (let i = 0; i < snake.length; i++) {
                if (newFood.x === snake[i].x && newFood.y === snake[i].y) {
                    foodOnSnake = true;
                    break;
                }
            }
        } while (foodOnSnake);
        
        food = newFood;
    }
    
    // 绘制游戏
    function drawGame() {
        // 清空画布
        ctx.fillStyle = '#e8f5e9';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 绘制网格线
        ctx.strokeStyle = '#c8e6c9';
        ctx.lineWidth = 0.5;
        
        for (let i = 0; i <= tileCount; i++) {
            // 垂直线
            ctx.beginPath();
            ctx.moveTo(i * gridSize, 0);
            ctx.lineTo(i * gridSize, canvas.height);
            ctx.stroke();
            
            // 水平线
            ctx.beginPath();
            ctx.moveTo(0, i * gridSize);
            ctx.lineTo(canvas.width, i * gridSize);
            ctx.stroke();
        }
        
        // 绘制食物
        ctx.fillStyle = '#f44336';
        ctx.beginPath();
        ctx.arc(
            food.x * gridSize + gridSize / 2,
            food.y * gridSize + gridSize / 2,
            gridSize / 2 - 2,
            0,
            Math.PI * 2
        );
        ctx.fill();
        
        // 绘制蛇
        snake.forEach((segment, index) => {
            // 蛇头和蛇身使用不同颜色
            if (index === 0) {
                ctx.fillStyle = '#388e3c'; // 蛇头颜色
            } else {
                ctx.fillStyle = '#4caf50'; // 蛇身颜色
            }
            
            ctx.fillRect(
                segment.x * gridSize + 1,
                segment.y * gridSize + 1,
                gridSize - 2,
                gridSize - 2
            );
            
            // 为蛇头添加眼睛
            if (index === 0) {
                ctx.fillStyle = 'white';
                
                // 根据移动方向确定眼睛位置
                let eyeX1, eyeY1, eyeX2, eyeY2;
                const eyeSize = 3;
                const eyeOffset = 5;
                
                if (velocityX === 1) { // 向右
                    eyeX1 = segment.x * gridSize + gridSize - eyeOffset;
                    eyeY1 = segment.y * gridSize + eyeOffset;
                    eyeX2 = segment.x * gridSize + gridSize - eyeOffset;
                    eyeY2 = segment.y * gridSize + gridSize - eyeOffset;
                } else if (velocityX === -1) { // 向左
                    eyeX1 = segment.x * gridSize + eyeOffset;
                    eyeY1 = segment.y * gridSize + eyeOffset;
                    eyeX2 = segment.x * gridSize + eyeOffset;
                    eyeY2 = segment.y * gridSize + gridSize - eyeOffset;
                } else if (velocityY === -1) { // 向上
                    eyeX1 = segment.x * gridSize + eyeOffset;
                    eyeY1 = segment.y * gridSize + eyeOffset;
                    eyeX2 = segment.x * gridSize + gridSize - eyeOffset;
                    eyeY2 = segment.y * gridSize + eyeOffset;
                } else if (velocityY === 1) { // 向下
                    eyeX1 = segment.x * gridSize + eyeOffset;
                    eyeY1 = segment.y * gridSize + gridSize - eyeOffset;
                    eyeX2 = segment.x * gridSize + gridSize - eyeOffset;
                    eyeY2 = segment.y * gridSize + gridSize - eyeOffset;
                } else { // 默认（游戏开始前）
                    eyeX1 = segment.x * gridSize + eyeOffset;
                    eyeY1 = segment.y * gridSize + eyeOffset;
                    eyeX2 = segment.x * gridSize + gridSize - eyeOffset;
                    eyeY2 = segment.y * gridSize + eyeOffset;
                }
                
                ctx.beginPath();
                ctx.arc(eyeX1, eyeY1, eyeSize, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.beginPath();
                ctx.arc(eyeX2, eyeY2, eyeSize, 0, Math.PI * 2);
                ctx.fill();
            }
        });
        
        // 游戏结束显示
        if (gameOver) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.fillStyle = 'white';
            ctx.font = '30px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2 - 20);
            
            ctx.font = '20px Arial';
            ctx.fillText(`最终得分: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
            
            ctx.font = '16px Arial';
            ctx.fillText('按"开始游戏"重新开始', canvas.width / 2, canvas.height / 2 + 60);
        }
    }
    
    // 键盘控制
    document.addEventListener('keydown', (e) => {
        if (!gameRunning || gamePaused) return;
        
        // 防止按相反方向键导致立即死亡
        switch (e.key) {
            case 'ArrowUp':
                if (velocityY !== 1) { // 不允许向下时按向上
                    velocityX = 0;
                    velocityY = -1;
                }
                break;
            case 'ArrowDown':
                if (velocityY !== -1) { // 不允许向上时按向下
                    velocityX = 0;
                    velocityY = 1;
                }
                break;
            case 'ArrowLeft':
                if (velocityX !== 1) { // 不允许向右时按向左
                    velocityX = -1;
                    velocityY = 0;
                }
                break;
            case 'ArrowRight':
                if (velocityX !== -1) { // 不允许向左时按向右
                    velocityX = 1;
                    velocityY = 0;
                }
                break;
        }
    });
    
    // 按钮事件监听
    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', pauseGame);
    restartBtn.addEventListener('click', restartGame);
    
    // 速度控制滑块事件监听
    speedSlider.addEventListener('input', function() {
        const newSpeed = parseInt(this.value);
        speedValue.textContent = newSpeed;
        speed = newSpeed;
        
        // 如果游戏正在运行，更新游戏速度
        if (gameRunning && !gamePaused) {
            clearInterval(gameInterval);
            gameInterval = setInterval(gameLoop, 1000 / speed);
        }
    });
    
    // 初始绘制游戏
    initGame();
    drawGame();
});