import {GoogleGenAI} from '@google/genai';

const API_KEY = process.env.GEMINI_KEY;
const MODEL="gemini-helium"
const EXIT="EXIT"
const HELP="HELP"

const ai = new GoogleGenAI({
    apiKey: String(API_KEY)
})

const history = [];
const outputs = []

async function callAI(question: String, model:String=MODEL){
    console.log("\nCalling model...\n")
    history.push({
        type: 'user_input' as const,
        content: [{type: 'text' as const, text: question}], 
    })
    const interaction = await ai.interactions.create({
      model: model,
      input: history,
      store: false
    });

    console.log(`\n> ${interaction.output_text}\n`)
    outputs.push(interaction.output_text)
}

function readInput() : String {
    return prompt("user >: ");
}

async function saveHistory(){
    const data = JSON.stringify(
        history.map((data,i) => ({...data, output:outputs[i]}))
    );
    const file_path = `chat-history-${Date.now()}.json`;
    console.log(`Saving history to file: ${file_path}...`);
    await Bun.write(file_path, data);
}


(async() => {
    while ( true ){
        const input = readInput();

        if(input == HELP){
            console.log(`
                TYPE:
                    HELP > For help (this output).
                    EXIT > To exit the application.
            `);
            continue;
        }
        else if( input == EXIT) break;

        await callAI(input);
    }

    saveHistory();
})();


