import RNFS from 'react-native-fs';
import { GEMINI_API_KEY } from '../config/env';

export interface ExtractedPlot {
    plotNumber: string;
    length: string;
    width: string;
    unit: 'feet' | 'meter';
    boundaryCoordinates: { x: number; y: number }[];
}

export const extractPlotsFromBlueprint = async (
    imageUri: string,
    width: number = 1000,
    height: number = 1000
): Promise<ExtractedPlot[]> => {
    try {
        const base64Image = await RNFS.readFile(imageUri, 'base64');

        const prompt = `Analyze this blueprint or map of plots. Extract all the plots visible. Return the result strictly as a JSON array of objects. Do not include markdown code blocks like \`\`\`json. The JSON array must contain objects with the following exactly typed keys: 
- 'plotNumber' (string)
- 'length' (string)
- 'width' (string)
- 'unit' (must be strictly 'feet' or 'meter')
- 'boundaryCoordinates' (an array of 4 objects with 'x' and 'y' number properties representing the corners of the plot, scaled to an image of size ${width}x${height} pixels).`;

        const requestBody = {
            contents: [
                {
                    parts: [
                        { text: prompt },
                        {
                            inlineData: {
                                mimeType: "image/jpeg",
                                data: base64Image
                            }
                        }
                    ]
                }
            ],
            generationConfig: {
                temperature: 0.2,
                responseMimeType: "application/json",
            }
        };

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            }
        );

        if (!response.ok) {
            const errorData = await response.text();
            console.error('Gemini API Error:', errorData);
            throw new Error(`Gemini API Error: ${response.status}`);
        }

        const responseData = await response.json();

        if (responseData.candidates && responseData.candidates.length > 0) {
            let text = responseData.candidates[0].content.parts[0].text;

            text = text.trim();
            if (text.startsWith('\`\`\`json')) {
                text = text.replace(/^\`\`\`json/, '').replace(/\`\`\`$/, '').trim();
            } else if (text.startsWith('\`\`\`')) {
                text = text.replace(/^\`\`\`/, '').replace(/\`\`\`$/, '').trim();
            }

            const plots: ExtractedPlot[] = JSON.parse(text);
            return plots;
        } else {
            throw new Error('No candidates found in Gemini response');
        }
    } catch (error) {
        console.error('Failed to extract plots with Gemini:', error);
        throw error;
    }
};
