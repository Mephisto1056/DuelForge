import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    console.log('开始创建种子数据...')

    // 创建测试用户
    const hashedPassword = await bcrypt.hash('123456', 10)

    // 创建管理员用户
    const admin = await prisma.user.upsert({
        where: { email: 'admin@duelforge.com' },
        update: {},
        create: {
            username: 'admin',
            email: 'admin@duelforge.com',
            password: hashedPassword,
            role: 'ADMIN'
        }
    })

    // 创建导师用户
    const mentor = await prisma.user.upsert({
        where: { email: 'mentor@duelforge.com' },
        update: {},
        create: {
            username: 'mentor',
            email: 'mentor@duelforge.com',
            password: hashedPassword,
            role: 'MENTOR'
        }
    })

    // 创建学员用户
    const trainee = await prisma.user.upsert({
        where: { email: 'trainee@duelforge.com' },
        update: {},
        create: {
            username: 'trainee',
            email: 'trainee@duelforge.com',
            password: hashedPassword,
            role: 'TRAINEE'
        }
    })

    // 创建示例任务
    const task1 = await prisma.task.upsert({
        where: { id: 'task-1' },
        update: {},
        create: {
            id: 'task-1',
            title: '电商客服对话练习',
            description: '模拟电商平台客服与客户的对话，处理退换货、物流查询等问题',
            industry: 'technology',
            difficulty: 'beginner',
            status: 'PUBLISHED',
            createdBy: mentor.id,
            data: {
                scenario: '客户咨询退货问题',
                objectives: ['耐心倾听客户需求', '提供专业解决方案', '维护客户关系'],
                background: '客户购买的商品有质量问题，希望退货退款'
            }
        }
    })

    const task2 = await prisma.task.upsert({
        where: { id: 'task-2' },
        update: {},
        create: {
            id: 'task-2',
            title: '保险销售对话练习',
            description: '模拟保险销售人员与潜在客户的对话，介绍产品优势',
            industry: 'finance',
            difficulty: 'intermediate',
            status: 'PUBLISHED',
            createdBy: mentor.id,
            data: {
                scenario: '向客户推荐健康保险',
                objectives: ['了解客户需求', '介绍产品特点', '处理客户异议'],
                background: '客户是30岁的白领，关注健康保障'
            }
        }
    })

    console.log('种子数据创建完成!')
    console.log('测试账号:')
    console.log('管理员: admin@duelforge.com / 123456')
    console.log('导师: mentor@duelforge.com / 123456')
    console.log('学员: trainee@duelforge.com / 123456')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })