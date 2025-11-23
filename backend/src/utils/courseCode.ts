/**
 * 课程代码生成工具
 * 生成6位英文数字组合的唯一课程代码
 */

/**
 * 生成随机课程代码
 * 格式：6位字符，包含大写字母和数字
 * 例如：ABC123, XYZ789, DEF456
 */
export function generateCourseCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';

    // 确保前3位是字母，后3位是数字
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';

    // 生成3位字母
    for (let i = 0; i < 3; i++) {
        result += letters.charAt(Math.floor(Math.random() * letters.length));
    }

    // 生成3位数字
    for (let i = 0; i < 3; i++) {
        result += numbers.charAt(Math.floor(Math.random() * numbers.length));
    }

    return result;
}

/**
 * 验证课程代码格式
 * @param courseCode 课程代码
 * @returns 是否为有效格式
 */
export function validateCourseCodeFormat(courseCode: string): boolean {
    // 检查长度
    if (courseCode.length !== 6) {
        return false;
    }

    // 检查格式：前3位字母，后3位数字
    const pattern = /^[A-Z]{3}[0-9]{3}$/;
    return pattern.test(courseCode);
}

/**
 * 生成唯一课程代码
 * 如果生成的代码已存在，会重新生成
 * @param checkExistence 检查代码是否已存在的函数
 * @param maxRetries 最大重试次数
 * @returns 唯一的课程代码
 */
export async function generateUniqueCourseCode(
    checkExistence: (code: string) => Promise<boolean>,
    maxRetries: number = 10
): Promise<string> {
    let attempts = 0;

    while (attempts < maxRetries) {
        const courseCode = generateCourseCode();
        const exists = await checkExistence(courseCode);

        if (!exists) {
            return courseCode;
        }

        attempts++;
    }

    throw new Error('无法生成唯一的课程代码，请稍后重试');
}